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
const MAX_EOCD_SCAN = 65557
const UTF8_MULTI_SAMPLE = 65536

const NAMED_ENTITIES = {
  nbsp: ' ',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  amp: '&',
  mdash: '—',
  ndash: '–',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  hellip: '…',
  middot: '·',
  copy: '©',
  reg: '®',
  trade: '™',
  times: '×',
  divide: '÷',
  plusmn: '±',
  ensp: ' ',
  emsp: '　',
  thinsp: ' ',
  laquo: '«',
  raquo: '»',
  bull: '•',
  deg: '°',
  para: '¶',
  sect: '§',
  shy: '',
  zwnj: '',
  zwj: '',
}

export class EpubError extends Error {}

function countUtf8MultiByte(buf) {
  const len = Math.min(buf.length, UTF8_MULTI_SAMPLE)
  let valid = 0
  let invalid = 0
  for (let i = 0; i < len; ) {
    const b = buf[i]
    if (b < 0x80) {
      i += 1
      continue
    }
    if (b >= 0xc2 && b <= 0xdf && i + 1 < len && (buf[i + 1] & 0xc0) === 0x80) {
      valid += 1
      i += 2
      continue
    }
    if (b >= 0xe0 && b <= 0xef && i + 2 < len && (buf[i + 1] & 0xc0) === 0x80 && (buf[i + 2] & 0xc0) === 0x80) {
      const cp = ((b & 0x0f) << 12) | ((buf[i + 1] & 0x3f) << 6) | (buf[i + 2] & 0x3f)
      if (cp >= 0x0800 && !(cp >= 0xd800 && cp <= 0xdfff)) {
        valid += 1
        i += 3
        continue
      }
    }
    if (
      b >= 0xf0 && b <= 0xf4 && i + 3 < len &&
      (buf[i + 1] & 0xc0) === 0x80 && (buf[i + 2] & 0xc0) === 0x80 && (buf[i + 3] & 0xc0) === 0x80
    ) {
      const cp = ((b & 0x07) << 18) | ((buf[i + 1] & 0x3f) << 12) | ((buf[i + 2] & 0x3f) << 6) | (buf[i + 3] & 0x3f)
      if (cp >= 0x10000 && cp <= 0x10ffff) {
        valid += 1
        i += 4
        continue
      }
    }
    invalid += 1
    i += 1
  }
  return { valid, invalid }
}

/** 通用字节解码：支持 UTF-16/UTF-8 BOM、少量坏字节 UTF-8 容错，以及 GB18030/Big5 回退。 */
export function decodeRawText(buf, declaredEncoding = '') {
  if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe) {
    return new TextDecoder('utf-16le', { fatal: false }).decode(buf.subarray(2)).replace(/\r\n?/g, '\n')
  }
  if (buf.length >= 2 && buf[0] === 0xfe && buf[1] === 0xff) {
    return new TextDecoder('utf-16be', { fatal: false }).decode(buf.subarray(2)).replace(/\r\n?/g, '\n')
  }
  if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    return new TextDecoder('utf-8', { fatal: false }).decode(buf.subarray(3)).replace(/\r\n?/g, '\n')
  }
  const hint = String(declaredEncoding || '').trim().toLowerCase()
  if (hint) {
    const normalized = hint === 'gbk' || hint === 'gb2312' ? 'gb18030' : hint
    try {
      const decoded = new TextDecoder(normalized, { fatal: false }).decode(buf)
      const bad = (decoded.match(/\uFFFD/g) || []).length
      if (bad === 0) return decoded.replace(/\r\n?/g, '\n')
    } catch {
      // 声明了未知编码时走自动探测
    }
  }

  let utf8 = null
  try {
    const text = new TextDecoder('utf-8', { fatal: false }).decode(buf)
    const bad = (text.match(/\uFFFD/g) || []).length
    if (bad === 0) return text.replace(/\r\n?/g, '\n')
    utf8 = { text, bad }
  } catch {
    utf8 = null
  }

  // 若采样区合法 UTF-8 多字节序列显著多于非法字节，则视为偶发坏字节的 UTF-8 文件，避免整本误判为 GB18030
  if (utf8) {
    const { valid, invalid } = countUtf8MultiByte(buf)
    if (valid > 0 && invalid <= Math.max(2, Math.floor(valid * 0.05))) {
      return utf8.text.replace(/\r\n?/g, '\n')
    }
  }

  let best = utf8
  for (const label of ['gb18030', 'big5']) {
    let text = ''
    try {
      text = new TextDecoder(label, { fatal: false }).decode(buf)
    } catch {
      continue
    }
    const bad = (text.match(/\uFFFD/g) || []).length
    if (!best || bad < best.bad) best = { text, bad }
    if (bad === 0) break
  }
  if (!best) throw new EpubError('无法识别文件编码')
  return best.text.replace(/\r\n?/g, '\n')
}

function sniffEncoding(buf) {
  const head = buf.subarray(0, Math.min(buf.length, 512)).toString('latin1')
  const xmlMatch = head.match(/<\?xml[^>]*encoding\s*=\s*["']([^"']+)["']/i)
  if (xmlMatch) return xmlMatch[1]
  const metaMatch = head.match(/<meta[^>]*charset\s*=\s*["']?([a-zA-Z0-9._-]+)/i)
  return metaMatch ? metaMatch[1] : ''
}

function readEocd(buf) {
  if (buf.length < 22) throw new EpubError('不是有效的 EPUB：找不到 ZIP 目录')
  const min = Math.max(0, buf.length - MAX_EOCD_SCAN)
  for (let i = buf.length - 22; i >= min; i -= 1) {
    if (buf.readUInt32LE(i) !== SIG_EOCD) continue
    const commentLength = buf.readUInt16LE(i + 20)
    if (i + 22 + commentLength === buf.length) return i
  }
  throw new EpubError('不是有效的 EPUB：找不到 ZIP 目录')
}

function readEntries(buf) {
  const eocd = readEocd(buf)
  const count = buf.readUInt16LE(eocd + 10)
  const centralSize = buf.readUInt32LE(eocd + 12)
  let offset = buf.readUInt32LE(eocd + 16)
  if (count === 0xffff || centralSize === 0xffffffff || offset === 0xffffffff) {
    throw new EpubError('暂不支持 ZIP64 格式的 EPUB')
  }
  if (count > MAX_ENTRIES) throw new EpubError('EPUB 文件条目过多')
  if (offset > eocd || offset + centralSize > eocd) {
    throw new EpubError('不是有效的 EPUB：ZIP 目录越界')
  }

  const entries = new Map()
  for (let i = 0; i < count; i += 1) {
    if (offset + 46 > buf.length) throw new EpubError('不是有效的 EPUB：ZIP 目录损坏')
    if (buf.readUInt32LE(offset) !== SIG_CENTRAL) throw new EpubError('不是有效的 EPUB：ZIP 目录签名无效')
    const flags = buf.readUInt16LE(offset + 8)
    const method = buf.readUInt16LE(offset + 10)
    const compressedSize = buf.readUInt32LE(offset + 20)
    const uncompressedSize = buf.readUInt32LE(offset + 24)
    const nameLength = buf.readUInt16LE(offset + 28)
    const extraLength = buf.readUInt16LE(offset + 30)
    const commentLength = buf.readUInt16LE(offset + 32)
    const localOffset = buf.readUInt32LE(offset + 42)
    const nextOffset = offset + 46 + nameLength + extraLength + commentLength
    if (nextOffset > buf.length) throw new EpubError('不是有效的 EPUB：ZIP 条目元数据越界')
    const name = buf.toString('utf8', offset + 46, offset + 46 + nameLength)
    entries.set(name, { flags, method, compressedSize, uncompressedSize, localOffset })
    offset = nextOffset
  }
  return entries
}

function readEntry(buf, entries, name, budget) {
  const entry = entries.get(name)
  if (!entry) return null
  if (entry.flags & 0x1) throw new EpubError(`EPUB 已加密或受 DRM 保护，暂不支持：${name}`)
  const at = entry.localOffset
  if (at < 0 || at + 30 > buf.length) throw new EpubError(`EPUB 条目偏移越界：${name}`)
  if (buf.readUInt32LE(at) !== SIG_LOCAL) throw new EpubError(`EPUB 条目损坏：${name}`)
  const localFlags = buf.readUInt16LE(at + 6)
  if (localFlags & 0x1) throw new EpubError(`EPUB 已加密或受 DRM 保护，暂不支持：${name}`)
  const nameLength = buf.readUInt16LE(at + 26)
  const extraLength = buf.readUInt16LE(at + 28)
  const start = at + 30 + nameLength + extraLength
  const end = start + entry.compressedSize
  if (start < 0 || end < start || end > buf.length) throw new EpubError(`EPUB 条目数据越界：${name}`)
  const slice = buf.subarray(start, end)
  const remaining = MAX_TOTAL_BYTES - budget.used
  if (remaining < 0) throw new EpubError('EPUB 解压后体积超限')
  const maxOutputLength = Math.min(MAX_ENTRY_BYTES, remaining)

  let data
  if (entry.method === 0) {
    if (slice.length > maxOutputLength) {
      throw new EpubError(slice.length > MAX_ENTRY_BYTES ? `EPUB 条目过大：${name}` : 'EPUB 解压后体积超限')
    }
    data = slice
  } else if (entry.method === 8) {
    // Node inflateRawSync 要求 maxOutputLength >= 1；总预算已耗尽时直接报超限
    if (maxOutputLength <= 0) throw new EpubError('EPUB 解压后体积超限')
    try {
      // 在解压过程中直接限制输出上限，防止高压缩比 Zip Bomb 先撑爆内存
      data = inflateRawSync(slice, { maxOutputLength })
    } catch (cause) {
      if (cause?.code === 'ERR_BUFFER_TOO_LARGE') {
        throw new EpubError(remaining < MAX_ENTRY_BYTES ? 'EPUB 解压后体积超限' : `EPUB 条目过大：${name}`)
      }
      throw new EpubError(`EPUB 条目解压失败：${name}`)
    }
  } else {
    throw new EpubError(`EPUB 不支持的压缩方式：${entry.method}`)
  }
  budget.used += data.length
  if (budget.used > MAX_TOTAL_BYTES) throw new EpubError('EPUB 解压后体积超限')
  return data
}

/** 单遍解码 XML/HTML 实体，防止双重解码和非法码点 RangeError。 */
function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (match, entity) => {
    if (entity[0] === '#') {
      const cp = entity[1] === 'x' || entity[1] === 'X'
        ? parseInt(entity.slice(2), 16)
        : Number(entity.slice(1))
      if (!Number.isInteger(cp) || cp < 0 || cp > 0x10ffff) return '\uFFFD'
      return String.fromCodePoint(cp)
    }
    return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, entity) ? NAMED_ENTITIES[entity] : match
  })
}

function stripXmlComments(xml) {
  return xml.replace(/<!--[\s\S]*?-->/g, '')
}

/** 解析 XML 属性（够用即可，不引第三方）。 */
function attrs(tag) {
  const out = {}
  const re = /([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g
  let m
  while ((m = re.exec(tag))) out[m[1]] = decodeEntities(m[3] ?? m[4] ?? '')
  return out
}

function resolvePath(base, href) {
  const stripped = String(href || '').split('#')[0].split('?')[0].replace(/\\/g, '/')
  let raw = stripped
  try {
    raw = decodeURIComponent(stripped)
  } catch {
    raw = stripped
  }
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
    .replace(/<!--[\s\S]*?-->/g, '')
    // 先剥离自闭合标签，防止 <script src="..."/> 一路吞到后续 </script>
    .replace(/<(script|style|head)\b[^>]*\/>/gi, '')
    .replace(/<(script|style|head)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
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
  const clean = stripXmlComments(html)
  const h = clean.match(/<h[12]\b[^>]*>([\s\S]*?)<\/h[12]\s*>/i)
  if (h) {
    const text = htmlToText(h[1]).replace(/\s+/g, ' ').trim()
    if (text) return text.slice(0, 60)
  }
  const t = clean.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i)
  if (t) {
    const text = htmlToText(t[1]).replace(/\s+/g, ' ').trim()
    if (text) return text.slice(0, 60)
  }
  return ''
}

function encryptedPathsOf(buf, entries, budget) {
  const encBuf = readEntry(buf, entries, 'META-INF/encryption.xml', budget)
  if (!encBuf) return new Set()
  const xml = stripXmlComments(decodeRawText(encBuf, sniffEncoding(encBuf)))
  const paths = new Set()
  const refRe = /<(?:[\w-]+:)?CipherReference\b[^>]*>/gi
  let m
  while ((m = refRe.exec(xml))) {
    const a = attrs(m[0])
    if (a.URI) paths.add(resolvePath('', a.URI))
  }
  return paths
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
  const containerXml = stripXmlComments(decodeRawText(container, sniffEncoding(container)))
  const rootTag = containerXml.match(/<(?:[\w-]+:)?rootfile\b[^>]*>/i)
  const opfPath = rootTag ? resolvePath('', attrs(rootTag[0])['full-path']) : ''
  if (!opfPath) throw new EpubError('不是有效的 EPUB：缺少 OPF 路径')

  const opfBuf = readEntry(buf, entries, opfPath, budget)
  if (!opfBuf) throw new EpubError('EPUB 缺少 OPF 文件')
  const opf = stripXmlComments(decodeRawText(opfBuf, sniffEncoding(opfBuf)))
  const encryptedPaths = encryptedPathsOf(buf, entries, budget)

  const metadataTitle = (() => {
    const m = opf.match(/<(?:[\w-]+:)?title\b[^>]*>([\s\S]*?)<\/(?:[\w-]+:)?title\s*>/i)
    return m ? htmlToText(m[1]).replace(/\s+/g, ' ').trim().slice(0, 80) : ''
  })()

  const items = new Map()
  const itemRe = /<(?:[\w-]+:)?item\b[^>]*>/gi
  let item
  while ((item = itemRe.exec(opf))) {
    const a = attrs(item[0])
    if (a.id && a.href) items.set(a.id, { href: a.href, type: a['media-type'] || '' })
  }

  const base = dirOf(opfPath)
  const spine = []
  const refRe = /<(?:[\w-]+:)?itemref\b[^>]*>/gi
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
    if (encryptedPaths.has(path)) throw new EpubError('EPUB 正文已加密或受 DRM 保护，暂不支持')
    const data = readEntry(buf, entries, path, budget)
    if (!data) continue
    const html = decodeRawText(data, sniffEncoding(data))
    const text = htmlToText(html)
    if (!text) continue
    chapters.push({ title: titleOfHtml(html), text })
  }

  if (!chapters.length) throw new EpubError('EPUB 里没有可读正文')
  return { title: metadataTitle, chapters }
}
