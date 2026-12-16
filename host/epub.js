/**
 * 零依赖 EPUB 解析：只依赖 node:zlib 解 ZIP，够了。
 * 只需要 container.xml → OPF spine → XHTML 正文，插图/字体一律跳过。
 */
import { inflateRawSync } from 'node:zlib'

const SIG_EOCD = 0x06054b50
const SIG_CENTRAL = 0x02014b50
const SIG_LOCAL = 0x04034b50

/** 单个条目解压上限，防 zip bomb。 */
const MAX_ENTRY_BYTES = 32 * 1024 * 1024
/** 整本书解压总上限。 */
const MAX_TOTAL_BYTES = 96 * 1024 * 1024
const MAX_ENTRIES = 20000

export class EpubError extends Error {}

function readEocd(buf) {
  const min = Math.max(0, buf.length - 66000)
  for (let i = buf.length - 22; i >= min; i -= 1) {
    if (buf.readUInt32LE(i) === SIG_EOCD) return i
  }
  throw new EpubError('不是有效的 EPUB：找不到 ZIP 目录')
}

function readEntries(buf) {
  const eocd = readEocd(buf)
  const count = buf.readUInt16LE(eocd + 10)
  let offset = buf.readUInt32LE(eocd + 16)
  if (count > MAX_ENTRIES) throw new EpubError('EPUB 文件条目过多')

  const entries = new Map()
  for (let i = 0; i < count; i += 1) {
    if (offset + 46 > buf.length || buf.readUInt32LE(offset) !== SIG_CENTRAL) break
    const method = buf.readUInt16LE(offset + 10)
    const compressedSize = buf.readUInt32LE(offset + 20)
    const nameLength = buf.readUInt16LE(offset + 28)
    const extraLength = buf.readUInt16LE(offset + 30)
    const commentLength = buf.readUInt16LE(offset + 32)
    const localOffset = buf.readUInt32LE(offset + 42)
    const name = buf.toString('utf8', offset + 46, offset + 46 + nameLength)
    entries.set(name, { method, compressedSize, localOffset })
    offset += 46 + nameLength + extraLength + commentLength
  }
  return entries
}

function readEntry(buf, entries, name, budget) {
  const entry = entries.get(name)
  if (!entry) return null
  const at = entry.localOffset
  if (buf.readUInt32LE(at) !== SIG_LOCAL) throw new EpubError(`EPUB 条目损坏：${name}`)
  const nameLength = buf.readUInt16LE(at + 26)
  const extraLength = buf.readUInt16LE(at + 28)
  const start = at + 30 + nameLength + extraLength
  const end = start + entry.compressedSize
  const slice = buf.subarray(start, Math.min(end, buf.length))
  let data
  if (entry.method === 0) {
    data = slice
  } else if (entry.method === 8) {
    data = inflateRawSync(slice)
  } else {
    throw new EpubError(`EPUB 不支持的压缩方式：${entry.method}`)
  }
  if (data.length > MAX_ENTRY_BYTES) throw new EpubError(`EPUB 条目过大：${name}`)
  budget.used += data.length
  if (budget.used > MAX_TOTAL_BYTES) throw new EpubError('EPUB 解压后体积超限')
  return data
}

/** 解析 XML 属性（够用即可，不引第三方）。 */
function attrs(tag) {
  const out = {}
  const re = /([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g
  let m
  while ((m = re.exec(tag))) out[m[1]] = m[3] ?? m[4] ?? ''
  return out
}

function decodeEntities(text) {
  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&mdash;/g, '—')
    .replace(/&ldquo;/g, '“')
    .replace(/&rdquo;/g, '”')
    .replace(/&hellip;/g, '…')
    .replace(/&amp;/g, '&')
}

function resolvePath(base, href) {
  const raw = decodeURIComponent(href.split('#')[0])
  if (!raw) return ''
  const parts = raw.startsWith('/') ? [] : base.split('/').filter(Boolean)
  for (const piece of raw.replace(/^\//, '').split('/')) {
    if (piece === '..') parts.pop()
    else if (piece !== '.' && piece) parts.push(piece)
  }
  return parts.join('/')
}

function dirOf(path) {
  const at = path.lastIndexOf('/')
  return at < 0 ? '' : path.slice(0, at)
}

/** XHTML → 纯文本，保留段落结构。 */
export function htmlToText(html) {
  let text = html
    .replace(/<(script|style|head)[\s\S]*?<\/\1>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h1|h2|h3|h4|h5|h6|li|tr|blockquote|section|article)>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
  text = decodeEntities(text)
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t\u00a0]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function titleOfHtml(html) {
  const h = html.match(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/i)
  if (h) {
    const text = htmlToText(h[1]).replace(/\s+/g, ' ').trim()
    if (text) return text.slice(0, 60)
  }
  const t = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  if (t) {
    const text = htmlToText(t[1]).replace(/\s+/g, ' ').trim()
    if (text) return text.slice(0, 60)
  }
  return ''
}

/**
 * 解析 EPUB，返回按 spine 顺序的章节。
 * @param {Buffer} buf
 * @returns {{ title: string, chapters: { title: string, text: string }[] }}
 */
export function parseEpub(buf) {
  const entries = readEntries(buf)
  const budget = { used: 0 }

  const container = readEntry(buf, entries, 'META-INF/container.xml', budget)
  if (!container) throw new EpubError('不是有效的 EPUB：缺少 container.xml')
  const rootTag = container.toString('utf8').match(/<rootfile\b[^>]*>/i)
  const opfPath = rootTag ? attrs(rootTag[0])['full-path'] : ''
  if (!opfPath) throw new EpubError('不是有效的 EPUB：缺少 OPF 路径')

  const opfBuf = readEntry(buf, entries, opfPath, budget)
  if (!opfBuf) throw new EpubError('EPUB 缺少 OPF 文件')
  const opf = opfBuf.toString('utf8')

  const metadataTitle = (() => {
    const m = opf.match(/<dc:title[^>]*>([\s\S]*?)<\/dc:title>/i)
    return m ? htmlToText(m[1]).replace(/\s+/g, ' ').trim().slice(0, 80) : ''
  })()

  const items = new Map()
  const itemRe = /<item\b[^>]*>/gi
  let item
  while ((item = itemRe.exec(opf))) {
    const a = attrs(item[0])
    if (a.id && a.href) items.set(a.id, { href: a.href, type: a['media-type'] || '' })
  }

  const base = dirOf(opfPath)
  const spine = []
  const refRe = /<itemref\b[^>]*>/gi
  let ref
  while ((ref = refRe.exec(opf))) {
    const a = attrs(ref[0])
    if (a.idref && items.has(a.idref)) spine.push(items.get(a.idref))
  }

  const chapters = []
  for (const item of spine) {
    const type = item.type.toLowerCase()
    if (type && !/xhtml|html|xml/.test(type)) continue
    const path = resolvePath(base, item.href)
    if (!path) continue
    const data = readEntry(buf, entries, path, budget)
    if (!data) continue
    const html = data.toString('utf8')
    const text = htmlToText(html)
    if (!text) continue
    chapters.push({ title: titleOfHtml(html), text })
  }

  if (!chapters.length) throw new EpubError('EPUB 里没有可读正文')
  return { title: metadataTitle, chapters }
}
