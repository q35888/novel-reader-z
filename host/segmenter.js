/**
 * 分章与分段：确定性输出，同样的文本 + 同样的密度永远得到同样的段落数组，
 * 这样进度索引可以在服务重启后继续对得上。
 */
import { DENSITY_WIDTH } from '../src/shared/defaults.js'

/** 汉字/全角算 1 em，西文字符算半个字宽，方便按混排文本估算行宽。 */
export function charWidth(ch) {
  const code = ch.codePointAt(0) ?? 0
  if (code === 0x20 || code === 0x09) return 0.35
  if (code < 0x2e80) return 0.55
  return 1
}

export function textWidth(text) {
  let width = 0
  for (const ch of text) width += charWidth(ch)
  return width
}

const HEADING = /^\s*(?:第[零〇一二三四五六七八九十百千万两0-9]+[章节回卷部篇集幕]|序章|楔子|引子|前言|后记|尾声|番外[^\n]{0,20}|chapter\s+[0-9ivxlcdm]+|prologue|epilogue)/i

function isHeading(line) {
  const text = line.trim()
  if (!text || text.length > 48) return false
  const match = HEADING.exec(text)
  if (!match) return false
  const rest = text.slice(match[0].length)
  // 网文标题常以感叹号或问号收尾（「第109章 异核装备的强大！」），
  // 这种情况要求标记后面有分隔符、且不像一句话，避免把正文行当标题。
  if (/[！？!?]$/.test(text)) {
    if (!/^[\s:：、·—－-]/.test(rest)) return false
    return rest.replace(/[！？!?\s]/g, '').length <= 24
  }
  // 其余情况：标题通常独立成行，不以句末标点结尾
  if (/[。…”』」，,；;]$/.test(text)) return false
  // 正文句子常出现「第X章的……，……」无分隔符后接句中标点，不应误拆章节或吞句
  if (rest && !/^[\s:：、·—－-]/.test(rest) && /[，,；;。]/.test(rest)) return false
  return true
}

const MD_HEADING = /^\s{0,3}(#{1,3})\s+(.+?)\s*#*$/

function splitMarkdownChapters(lines) {
  const chapters = []
  let title = ''
  let body = []
  let inFence = false
  const flush = () => {
    const content = body.join('\n').trim()
    if (!content && !title) return
    chapters.push({ title: title || '', text: content })
  }
  for (const line of lines) {
    if (/^\s{0,3}(?:```|~~~)/.test(line)) inFence = !inFence
    const match = !inFence ? MD_HEADING.exec(line) : null
    if (match) {
      const heading = match[2].trim()
      if (heading && heading.length <= 64) {
        flush()
        title = heading.slice(0, 48)
        body = []
        continue
      }
    }
    body.push(line)
  }
  flush()
  return chapters.filter((chapter) => chapter.text)
}

/** 长文本按视觉宽度切块，用于没有章节标记的书。 */
function chunkText(text, width) {
  const paragraphs = text.split(/\n{2,}/)
  const chunks = []
  let current = []
  let used = 0
  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim()
    if (!trimmed) continue
    const w = textWidth(trimmed)
    if (used > 0 && used + w > width) {
      chunks.push(current.join('\n\n'))
      current = []
      used = 0
    }
    if (w > width * 1.4) {
      // 超长单段：按宽度硬切，避免整段成为一段无法阅读的墙
      let piece = ''
      let pieceWidth = 0
      for (const ch of trimmed) {
        piece += ch
        pieceWidth += charWidth(ch)
        if (pieceWidth >= width) {
          chunks.push(piece)
          piece = ''
          pieceWidth = 0
        }
      }
      if (piece.trim()) {
        current = [piece]
        used = textWidth(piece)
      }
      continue
    }
    current.push(trimmed)
    used += w
  }
  if (current.length) chunks.push(current.join('\n\n'))
  return chunks
}

/**
 * 按章节标记切分；没有标记的书按 DENSITY 宽度的 14 倍左右切成「第 N 部分」。
 * @param {string} rawText
 * @param {{ markdown?: boolean }} [options]
 * @returns {{ title: string, text: string }[]}
 */
export function splitChapters(rawText, { markdown = false } = {}) {
  const text = String(rawText).replace(/\r\n?/g, '\n').trim()
  if (!text) return []

  const lines = text.split('\n')
  const chapters = []
  let title = ''
  let body = []

  const flush = () => {
    const content = body.join('\n').trim()
    if (!content && !title) return
    chapters.push({ title: title || '', text: content })
  }

  for (const line of lines) {
    if (isHeading(line)) {
      flush()
      title = line.trim().slice(0, 48)
      body = []
      continue
    }
    body.push(line)
  }
  flush()

  const real = chapters.filter((chapter) => chapter.text)
  // 没有切出多章时，对 Markdown 文档或含 ATX 标题的文本回退按 # 标题分章
  if (real.length <= 1) {
    const mdChapters = splitMarkdownChapters(lines)
    if (mdChapters.length >= 2 || (markdown && mdChapters.length === 1 && mdChapters[0].title)) {
      if (mdChapters.length >= 2) {
        return mdChapters.map((chapter, i) => ({
          title: chapter.title || `第 ${i + 1} 部分`,
          text: chapter.text,
        }))
      }
      if (!chapters[0]?.title) chapters[0] = mdChapters[0]
    }
  }
  // 只有一章或干脆没切出章节标记时，退化成等宽分块；若原单章有标题则保留前缀
  if (real.length <= 1) {
    const chunks = chunkText(text, DENSITY_WIDTH.long * 14)
    const singleTitle = real[0]?.title || chapters[0]?.title || ''
    if (chunks.length <= 1) return [{ title: singleTitle, text }]
    return chunks.map((chunk, i) => ({
      title: singleTitle ? `${singleTitle} (${i + 1}/${chunks.length})` : `第 ${i + 1} 部分`,
      text: chunk,
    }))
  }
  return real.map((chapter, i) => ({
    title: chapter.title || `第 ${i + 1} 部分`,
    text: chapter.text,
  }))
}

// 只记录段首在章节原文中的位置。排版只改变分段，不重写原文和换行。
const SENTENCE = /[^。！？!?；;…\n]*[。！？!?；;…]+[”』」"')）]*|[^。！？!?；;…\n]+|\n+/gu

export function segmentBook(chapters, density) {
  const limit = DENSITY_WIDTH[density] ?? DENSITY_WIDTH.medium
  const passages = []
  const outlines = []
  let base = 0
  for (const chapter of chapters) {
    const { text } = chapter
    const chapterIndex = outlines.length
    const start = passages.length
    let left = 0
    let width = 0
    function cut(right) {
      const raw = text.slice(left, right)
      const content = raw.trim()
      if (content) {
        // 记录本段起点是否处于自然段首，供渲染层精准控制首行缩进，不改动 text 与 offset 契约
        const startsParagraph =
          left === 0 ||
          text[left - 1] === '\n' ||
          raw[0] === '\n' ||
          /^(?:\u3000|[ \t]{2,})/.test(raw)
        passages.push({
          text: content,
          chapter: chapterIndex,
          offset: base + left + raw.indexOf(content),
          startsParagraph,
        })
      }
      left = right
      width = 0
    }
    for (const token of text.matchAll(SENTENCE)) {
      if (token[0][0] === '\n') continue
      const w = textWidth(token[0])
      if (width && width + w > limit) cut(token.index)
      if (w <= limit * 1.5) {
        width += w
        continue
      }
      let at = token.index
      for (const ch of token[0]) {
        width += charWidth(ch)
        at += ch.length
        if (width >= limit) cut(at)
      }
    }
    cut(text.length)
    if (passages.length > start) outlines.push({ title: chapter.title, index: start })
    base += text.length + 1
  }
  if (!passages.length) {
    passages.push({ text: '', chapter: 0, offset: 0 })
    outlines.push({ title: '', index: 0 })
  }
  return { passages, chapters: outlines, length: Math.max(1, base - 1) }
}

/** 旧版只存 index/total。重放旧切分规则，把旧段首定位回原始章节，不依赖新段数。 */
export function legacyOffsets(chapters, density) {
  const limit = DENSITY_WIDTH[density]
  const offsets = []
  let base = 0
  for (const { text } of chapters) {
    let width = 0
    for (const block of text.matchAll(/[^\n]+(?:\n(?!\n)[^\n]+)*/g)) {
      const plain = block[0].replace(/\n/g, '')
      let scan = 0, breaks = 0
      const offset = i => {
        while (scan < i + breaks) if (block[0][scan++] === '\n') breaks++
        while (block[0][scan] === '\n') { scan++; breaks++ }
        return base + block.index + scan
      }
      for (const match of plain.matchAll(/[^。！？!?；;…]+[。！？!?；;…]+[”』」"')）]*|[^。！？!?；;…]+/g)) {
        const sentence = match[0].trim()
        if (!sentence) continue
        const w = textWidth(sentence)
        let i = match.index + match[0].indexOf(sentence)
        if (w + width > limit) width = 0
        if (w <= limit * 1.5) {
          if (!width) offsets.push(offset(i))
          width += w
        } else {
          for (const ch of sentence) {
            if (!width) offsets.push(offset(i))
            width += charWidth(ch)
            if (width >= limit) width = 0
            i += ch.length
          }
        }
      }
    }
    base += text.length + 1
  }
  return offsets
}

export function indexAt(offsets, offset) {
  let lo = 0, hi = offsets.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (offsets[mid] <= offset) lo = mid + 1
    else hi = mid
  }
  return Math.max(0, lo - 1)
}

/** 把旧密度下的进度按百分比映射到新密度。 */
export function remapIndex(index, fromTotal, toTotal) {
  if (!Number.isFinite(index) || !Number.isFinite(fromTotal) || fromTotal <= 0) return 0
  if (!Number.isFinite(toTotal) || toTotal <= 0) return 0
  const ratio = Math.min(1, Math.max(0, index / Math.max(1, fromTotal - 1)))
  return Math.min(toTotal - 1, Math.max(0, Math.round(ratio * (toTotal - 1))))
}
