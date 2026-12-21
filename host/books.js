/**
 * 本地书库：目录解析、编码识别、导入导出、段落缓存与索引。
 * 解析结果按 (文件大小, mtime) 失效，换密度只重算分段不重读文件。
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { BOOK_EXTS, DENSITY_ORDER } from '../src/shared/defaults.js'
import { decodeRawText, parseEpub, EpubError } from './epub.js'
import { indexAt, legacyOffsets, remapIndex, segmentBook, splitChapters } from './segmenter.js'
import { readState, writeState } from './state.js'

export const MAX_BOOK_BYTES = 12 * 1024 * 1024
/** 含正文的备份导出上限（base64 编码后约 16 MB，匹配前端 18 MB 恢复上限）。 */
export const MAX_BACKUP_TEXT_BYTES = 12 * 1024 * 1024
const PASSAGE_CACHE_LIMIT = 3
const CHAPTER_CACHE_LIMIT = 4

export class LibraryError extends Error {
  constructor(message, status = 400) {
    super(message)
    this.status = status
  }
}

/** 书库目录：配置优先，否则 $DSH_HOME/novel-reader/books。 */
export function resolveLibraryDir(config) {
  const configured = typeof config?.booksDir === 'string' ? config.booksDir.trim() : ''
  if (configured) return path.resolve(configured.replace(/^~(?=$|[/\\])/, os.homedir()))
  const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
  return path.join(home, 'novel-reader', 'books')
}

export function stateFileOf(dir) {
  return path.join(path.dirname(dir), 'state.json')
}

export function encodeId(name) {
  return Buffer.from(name, 'utf8').toString('base64url')
}

export function decodeId(id) {
  if (typeof id !== 'string' || !id) throw new LibraryError('缺少书籍 id')
  let name = ''
  try {
    name = Buffer.from(id, 'base64url').toString('utf8')
  } catch {
    throw new LibraryError('非法的书籍 id')
  }
  return assertName(name)
}

/** 只允许书库目录下的纯文件名，扩展名在白名单里。 */
export function assertName(name) {
  if (typeof name !== 'string') throw new LibraryError('非法的文件名')
  if (!name || name === '.' || name === '..' || /[/\\\0]/.test(name)) {
    throw new LibraryError('非法的文件名')
  }
  if (path.basename(name) !== name) throw new LibraryError('非法的文件名')
  const match = name.match(/\.(txt|md|markdown|epub)$/i)
  if (!match) throw new LibraryError('只支持 TXT / MD / EPUB')
  const stem = name.slice(0, -match[0].length)
  if (!stem || !stem.trim()) throw new LibraryError('非法的文件名')
  return name
}

/** 兼容 UTF-16/UTF-8 BOM、少量坏字节 UTF-8 容错以及 GB18030/Big5 回退。 */
export function decodeText(buf) {
  try {
    return decodeRawText(buf)
  } catch (cause) {
    if (cause instanceof EpubError) throw new LibraryError(cause.message)
    throw cause
  }
}

/** 文件名 → 展示标题：去扩展名，去常见的站点后缀。 */
export function titleOf(name, fallback = '') {
  const stem = String(name || '').replace(/\.[^.]+$/, '')
  const cleaned = stem
    .replace(/[（(][^）)]{0,20}(精校|完本|全本|txt|epub|下载)[^）)]{0,20}[）)]/gi, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
  return (cleaned || stem || fallback).slice(0, 80)
}

function statOf(file) {
  try {
    const info = fs.lstatSync(file)
    if (!info.isFile()) return null
    return { size: info.size, mtime: info.mtimeMs }
  } catch {
    return null
  }
}

export class Library {
  constructor(config) {
    this.dir = resolveLibraryDir(config)
    this.file = stateFileOf(this.dir)
    this.state = readState(this.file)
    this.chapters = new Map()
    this.passages = new Map()
    this.invalid = new Map()
    fs.mkdirSync(this.dir, { recursive: true })
  }

  save() {
    writeState(this.file, this.state)
  }

  dispose() {
    this.chapters.clear()
    this.passages.clear()
    this.invalid.clear()
  }

  cacheChapters(id, record) {
    if (this.chapters.has(id)) this.chapters.delete(id)
    this.chapters.set(id, record)
    while (this.chapters.size > CHAPTER_CACHE_LIMIT) {
      this.chapters.delete(this.chapters.keys().next().value)
    }
  }

  files() {
    let names = []
    try {
      names = fs.readdirSync(this.dir)
    } catch {
      return []
    }
    const out = []
    for (const name of names) {
      if (!BOOK_EXTS.some((ext) => name.toLowerCase().endsWith(ext))) continue
      const stat = statOf(path.join(this.dir, name))
      if (!stat || !stat.size) continue
      out.push({ name, ...stat })
    }
    out.sort((a, b) => a.name.localeCompare(b.name, 'zh-Hans-CN'))
    return out
  }

  /** 目录里有、索引里没有（或已过期）的书，重新解析一次并写回索引。 */
  syncIndex() {
    const files = this.files()
    const alive = new Set()
    let changed = false
    for (const file of files) {
      const id = encodeId(file.name)
      alive.add(id)
      const cached = this.state.index[id]
      const progress = this.state.progress[id]
      const stale = !cached || cached.size !== file.size || cached.mtime !== file.mtime || cached.layout !== 2
      if (!stale && !this.invalid.has(id) && (!progress || progress.positions)) continue
      try {
        const parsed = this.parse(file.name)
        this.invalid.delete(id)
        this.state.index[id] = { size: file.size, mtime: file.mtime, title: parsed.title, counts: parsed.counts, layout: 2 }
        if (progress) this.state.progress[id] = this.project(id, progress)
        changed = true
      } catch (cause) {
        // 一册损坏不影响其他书，保留旧书的进度，修复文件后可重新扫描。
        this.invalid.set(id, { name: file.name, error: cause.message })
      }
    }
    for (const id of this.invalid.keys()) if (!alive.has(id)) this.invalid.delete(id)
    for (const id of Object.keys(this.state.index)) {
      if (!alive.has(id)) {
        delete this.state.index[id]
        changed = true
      }
    }
    // 仅在显式删除书籍时清理进度，防止书库临时卸载或外部改名导致阅读进度永久丢失
    if (this.state.currentBookId && !alive.has(this.state.currentBookId)) {
      this.state.currentBookId = ''
      changed = true
    }
    if (changed) this.save()
  }

  /** 读取并解析一本书（带缓存），返回 chapters + 各密度段落数。 */
  parse(name) {
    const file = path.join(this.dir, name)
    const stat = statOf(file)
    if (!stat) throw new LibraryError('文件不存在')
    const id = encodeId(name)
    const cached = this.chapters.get(id)
    if (cached && cached.size === stat.size && cached.mtime === stat.mtime) {
      // 命中时刷新 LRU 顺序
      this.chapters.delete(id)
      this.chapters.set(id, cached)
      return cached
    }

    const record = this.decode(name, fs.readFileSync(file))
    Object.assign(record, stat)
    this.cacheChapters(id, record)
    for (const key of this.passages.keys()) if (key.startsWith(`${id}|`)) this.passages.delete(key)
    return record
  }

  decode(name, buf) {
    let raw = ''
    let title = ''
    if (name.toLowerCase().endsWith('.epub')) {
      let parsed
      try {
        parsed = parseEpub(buf)
      } catch (cause) {
        if (cause instanceof EpubError) throw new LibraryError(cause.message)
        throw cause
      }
      // 正文首行已包含章节标题时不再重复拼接
      raw = parsed.chapters
        .map((chapter) => {
          const head = chapter.title?.trim() || ''
          const text = chapter.text || ''
          if (!head) return text
          const firstLine = text.split('\n', 1)[0].trim()
          if (firstLine === head || (head.length >= 60 && firstLine.startsWith(head))) return text
          return `${head}\n\n${text}`
        })
        .join('\n\n')
      title = parsed.title || titleOf(name)
    } else {
      raw = decodeText(buf)
      title = titleOf(name)
    }

    const chapters = splitChapters(raw, { markdown: /\.(md|markdown)$/i.test(name) })
    if (!chapters.length) throw new LibraryError('没有可阅读的正文')
    const counts = {}, offsets = {}
    let length
    for (const density of DENSITY_ORDER) {
      const result = segmentBook(chapters, density)
      offsets[density] = result.passages.map(item => item.offset)
      counts[density] = result.passages.length
      length = result.length
    }
    return { title, chapters, counts, offsets, length }
  }

  /** 某书某密度的段落数组（LRU 上限 3 本）。 */
  passagesOf(id, density) {
    const name = decodeId(id)
    const record = this.parse(name)
    const key = `${id}|${density}`
    const cached = this.passages.get(key)
    if (cached) {
      this.passages.delete(key)
      this.passages.set(key, cached)
      return cached
    }
    const segmented = segmentBook(record.chapters, density)
    this.passages.set(key, segmented)
    while (this.passages.size > PASSAGE_CACHE_LIMIT) {
      this.passages.delete(this.passages.keys().next().value)
    }
    return segmented
  }

  // 进度以原文为准；三个段号只用来展示。旧备份首次读取时重建锚点。
  project(id, entry) {
    const { chapters, counts, offsets, length } = this.parse(decodeId(id))
    let density = entry.density || this.state.settings.density
    let offset = entry.offset
    if (!Number.isSafeInteger(offset)) {
      const candidates = [...new Set([density, ...DENSITY_ORDER])]
      for (const candidate of candidates) {
        const legacy = legacyOffsets(chapters, candidate)
        if (legacy.length !== entry.total) continue
        density = candidate
        offset = legacy[entry.index]
        break
      }
      offset ??= offsets[density][remapIndex(entry.index, entry.total, counts[density])]
    }
    offset = Math.max(0, Math.min(length - 1, offset))
    const positions = Object.fromEntries(DENSITY_ORDER.map(d => [d, indexAt(offsets[d], offset)]))
    const index = positions[density], total = counts[density]
    const percent = total > 1 && index === total - 1 ? 100 : Math.min(99.9, Math.round(offset / length * 1000) / 10)
    return { offset, positions, index, total, density, percent, updatedAt: entry.updatedAt }
  }

  outline(id, density) {
    return this.passagesOf(id, density).chapters
  }

  /** 取一段正文；index 缺省时用进度。 */
  passage(id, density, index, withOutline = true) {
    const segmented = this.passagesOf(id, density)
    const total = segmented.passages.length
    let stored = this.state.progress[id]
    if (stored && !stored.positions) stored = this.project(id, stored)
    const target = Number.isFinite(index) ? Math.min(total - 1, Math.max(0, Math.floor(index))) : stored?.positions[density] ?? 0
    const item = segmented.passages[target]
    const chapter = segmented.chapters[item.chapter]
    const current = stored?.positions[density] === target ? stored : this.project(id, {offset:item.offset, density})
    const book = this.state.index[id] || {}
    return {
      bookId: id,
      title: book.title || '',
      chapter: chapter.title,
      chapterIndex: item.chapter,
      density,
      index: target,
      total,
      percent: current.percent,
      text: item.text,
      startsParagraph: item.startsParagraph !== false,
      ...(withOutline ? { chapters: segmented.chapters } : {}),
    }
  }

  books() {
    return this.files().filter(file => !this.invalid.has(encodeId(file.name))).map((file) => {
      const id = encodeId(file.name)
      const meta = this.state.index[id] || { title: titleOf(file.name), counts: {} }
      const progress = this.state.progress[id] || { index: 0, total: 0 }
      return {
        id,
        name: file.name,
        title: meta.title || titleOf(file.name),
        ext: path.extname(file.name).slice(1).toLowerCase(),
        bytes: file.size,
        counts: meta.counts || {},
        progress,
      }
    })
  }

  /** 没有显式选书时退回书库第一本：首次导入后直接可读，不要求先点一次。 */
  currentId() {
    const id = this.state.currentBookId
    return id && !this.invalid.has(id) ? id : this.books()[0]?.id || ''
  }

  snapshot() {
    this.syncIndex()
    return {
      dir: this.dir,
      books: this.books(),
      currentBookId: this.currentId(),
      settings: this.state.settings,
      progress: this.state.progress,
      invalid: [...this.invalid.values()],
    }
  }

  /** 导入：接受 utf8 文本或 base64，落盘后立刻解析入索引。 */
  importBook(payload) {
    const name = assertName(payload?.name)
    if (!name.toLowerCase().endsWith('.epub') && !/\.(txt|md|markdown)$/i.test(name)) {
      throw new LibraryError('只支持 TXT / MD / EPUB')
    }
    const buf =
      payload?.encoding === 'base64'
        ? Buffer.from(String(payload.data || ''), 'base64')
        : Buffer.from(String(payload.data || ''), 'utf8')
    if (!buf.length) throw new LibraryError('文件是空的')
    if (buf.length > MAX_BOOK_BYTES) throw new LibraryError('文件超过 12 MB')

    // 同名文件先落成「名字 (2).txt」，不覆盖已有藏书
    const ext = path.extname(name)
    const stem = name.slice(0, -ext.length)
    let finalName = name
    let n = 2
    while (fs.existsSync(path.join(this.dir, finalName))) {
      finalName = `${stem} (${n})${ext}`
      n += 1
    }
    const parsed = this.decode(finalName, buf)
    const dest = path.join(this.dir, finalName)
    fs.writeFileSync(dest, buf, { flag: 'wx' })
    const id = encodeId(finalName)
    const mtime = statOf(dest).mtime
    this.cacheChapters(id, { ...parsed, size: buf.length, mtime })
    this.state.index[id] = {
      layout: 2,
      size: buf.length,
      mtime,
      title: parsed.title,
      counts: parsed.counts,
    }
    if (!this.state.currentBookId) this.state.currentBookId = id
    this.save()
    return { book: this.books().find((book) => book.id === id) || null, id }
  }

  remove(id) {
    const name = decodeId(id)
    const file = path.join(this.dir, name)
    try {
      const info = fs.lstatSync(file)
      if (info.isSymbolicLink() || !info.isFile()) throw new LibraryError('拒绝删除非常规文件')
      const realDir = fs.realpathSync(this.dir)
      const realFile = fs.realpathSync(file)
      const rel = path.relative(realDir, realFile)
      if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
        throw new LibraryError('拒绝删除书库外的文件')
      }
    } catch (cause) {
      if (cause instanceof LibraryError) throw cause
      if (cause.code !== 'ENOENT') throw new LibraryError('删除失败')
    }
    try {
      fs.unlinkSync(file)
    } catch (cause) {
      if (cause.code !== 'ENOENT') throw new LibraryError('删除失败')
    }
    delete this.state.index[id]
    delete this.state.progress[id]
    this.chapters.delete(id)
    this.invalid.delete(id)
    for (const key of this.passages.keys()) if (key.startsWith(`${id}|`)) this.passages.delete(key)
    if (this.state.currentBookId === id) this.state.currentBookId = ''
    this.save()
    return { removed: name }
  }

  setCurrent(id) {
    if (id && !this.books().some(book => book.id === id)) throw new LibraryError('书籍不存在')
    this.state.currentBookId = id || ''
    this.save()
    return this.state.currentBookId
  }

  /** 推进进度并返回新段落。delta 与 index 二选一。 */
  advance({ bookId, delta, index, density }) {
    const id = encodeId(decodeId(bookId))
    const segmented = this.passagesOf(id, density)
    const total = segmented.passages.length
    const current = this.state.progress[id]
    let target
    if (Number.isFinite(index)) {
      target = Math.floor(index)
    } else {
      const from = current ? (current.positions ? current : this.project(id,current)).positions[density] : 0
      target = from + (Number.isFinite(delta) ? Math.floor(delta) : 0)
    }
    target = Math.min(total - 1, Math.max(0, target))
    this.state.progress[id] = this.project(id, { offset: segmented.passages[target].offset, density, updatedAt: Date.now() })
    this.state.currentBookId = id
    this.save()
    return { passage: this.passage(id, density, target, false), progress: this.state.progress[id] }
  }

  backup({ withText = false } = {}) {
    const files = this.files()
    if (withText) {
      const totalBytes = files.reduce((sum, file) => sum + file.size, 0)
      if (totalBytes > MAX_BACKUP_TEXT_BYTES) {
        throw new LibraryError('书库总大小超过 12 MB 备份上限，请使用不含正文的进度备份', 413)
      }
    }
    const books = withText
      ? files.map((file) => ({
          name: file.name,
          data: fs.readFileSync(path.join(this.dir, file.name)).toString('base64'),
        }))
      : files.map((file) => ({ name: file.name }))
    return {
      format: 'novel-reader-backup',
      version: 1,
      createdAt: new Date().toISOString(),
      books,
      withText,
      progress: this.state.progress,
      currentBookId: this.state.currentBookId,
    }
  }

  /** 恢复只补不覆盖：书已存在就跳过，进度按较新的 updatedAt 取。 */
  restore(backup) {
    if (!backup || backup.format !== 'novel-reader-backup') throw new LibraryError('不是 novel-reader 的备份文件')
    let added = 0
    let merged = 0
    let skipped = 0
    this.syncIndex()
    const books = Array.isArray(backup.books) ? backup.books : []
    for (const entry of books) {
      let name = ''
      try {
        name = assertName(entry?.name)
      } catch {
        continue
      }
      const exists = fs.existsSync(path.join(this.dir, name))
      if (!exists && typeof entry.data === 'string' && entry.data) {
        try {
          this.importBook({ name, data:entry.data, encoding:'base64' })
          added += 1
        } catch (error) {
          if (!(error instanceof LibraryError)) throw error
          skipped++
          continue
        }
      }
      const id = encodeId(name)
      if (!this.state.index[id] || this.invalid.has(id)) { skipped++; continue }
      const incoming = backup.progress?.[id]
      const validIndex = typeof incoming?.index === 'number' && Number.isFinite(incoming.index) && incoming.index >= 0
      if (validIndex) {
        const local = this.state.progress[id]
        if (!local || Number(incoming.updatedAt || 0) > Number(local.updatedAt || 0)) {
          const validOffset = Number.isSafeInteger(incoming.offset) && incoming.offset >= 0 ? incoming.offset : undefined
          this.state.progress[id] = this.project(id, {
            offset: validOffset,
            density: DENSITY_ORDER.includes(incoming.density) ? incoming.density : undefined,
            index: Math.floor(incoming.index),
            total: Math.max(0, Math.floor(Number(incoming.total) || 0)),
            updatedAt: Number(incoming.updatedAt) || Date.now(),
          })
          merged += 1
        }
      }
    }
    if (merged) this.save()
    return { added, merged, skipped }
  }
}
