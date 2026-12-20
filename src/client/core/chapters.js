/** 目录导航的纯函数：从标题识别章号、查找与筛选，不依赖界面。 */

const CN_DIGITS = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 }
const CN_UNITS = { 十: 10, 百: 100, 千: 1000, 万: 10000 }
const VOLUME_PREFIX = /^第\s*(?:[0-9]+|[零〇一二两三四五六七八九十百千万]+)\s*卷\s*/
const CHAPTER_PREFIX = /^\s*第\s*([0-9]+|[零〇一二两三四五六七八九十百千万]+)\s*(?:章|节|回|卷|篇|集|幕|部(?!分))/

function chineseToInt(text) {
  // “一〇九”逐位读，“一百零九”按单位读。
  if (!/[十百千万]/.test(text)) return Number([...text].map(ch => CN_DIGITS[ch]).join(''))
  let total = 0
  let section = 0
  let number = 0
  for (const char of text) {
    if (Object.prototype.hasOwnProperty.call(CN_DIGITS, char)) {
      number = CN_DIGITS[char]
      continue
    }
    const unit = CN_UNITS[char]
    if (!unit) continue
    if (unit === 10000) {
      total += (section + number) * unit
      section = 0
    } else {
      // “十六”里的十前面没有数字，按一十算
      section += (number || 1) * unit
    }
    number = 0
  }
  return total + section + number
}

function tokenToInt(token) {
  if (/^\d+$/.test(token)) return Number(token)
  return chineseToInt(token)
}

function normalize(value) {
  return String(value ?? '').normalize('NFKC').trim().toLowerCase()
}

/** 从原始标题取章号，序章和自动生成的“第 N 部分”不算带章号的标题。 */
export function chapterNumber(title) {
  const text = normalize(title)
  // “第一卷 第十章”先剥离前置卷标，避免所有章节都被识别成卷号 1
  const withoutVolume = text.replace(VOLUME_PREFIX, '')
  const match = (withoutVolume !== text && (withoutVolume.match(CHAPTER_PREFIX) || withoutVolume.match(/^chapter\s+(\d+)\b/)))
    || text.match(CHAPTER_PREFIX)
    || text.match(/^chapter\s+(\d+)\b/)
  if (!match) return null
  const value = tokenToInt(match[1])
  return Number.isSafeInteger(value) && value >= 0 ? value : null
}

/** 用户输入纯数字或带“第…章”的章号；不是章号时返回 null。 */
function queryNumber(text) {
  const match = text.match(/^第?\s*([0-9]+|[零〇一二两三四五六七八九十百千万]+)\s*(?:章|节|回|卷|篇|集|幕|部)?$/)
    || text.match(/^chapter\s+(\d+)$/)
  if (!match) return null
  const value = tokenToInt(match[1])
  return Number.isSafeInteger(value) ? value : -1
}

/** 二分找到包含当前段落的目录项位置，没有则返回 -1。 */
export function chapterAt(items, index) {
  let low = 0
  let high = items.length - 1
  let found = -1
  while (low <= high) {
    const middle = (low + high) >> 1
    if (items[middle].index <= index) {
      found = middle
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return found
}

/** 数字查章号，文字查标题。只有全书都没有章号时才按目录序号找。 */
export function filterChapters(items, query) {
  const text = normalize(query)
  if (!text) return items
  const wanted = queryNumber(text)
  if (wanted === null) return items.filter(item => normalize(item.title).includes(text))
  let numbered = false
  const matched = items.filter(item => {
    const n = chapterNumber(item.title)
    if (n !== null) numbered = true
    return n === wanted
  })
  return !numbered && wanted > 0 && wanted <= items.length ? [items[wanted - 1]] : matched
}

/** 重号或多个匹配由读者选，不擅自跳到第一项。 */
export function resolveChapter(items, query, matches = filterChapters(items, query)) {
  return normalize(query) && matches.length === 1 ? items.indexOf(matches[0]) : -1
}

/** 序章、重号、断号都不能用列表位置伪造章号范围。 */
export function chapterRange(items, start, size) {
  const end = Math.min(start + size, items.length)
  if (start >= end) return null
  const first = chapterNumber(items[start].title)
  if (first === null) return null
  for (let i = start + 1; i < end; i++) {
    if (chapterNumber(items[i].title) !== first + i - start) return null
  }
  return [first, first + (end - start - 1)]
}

/** 按目录顺序分组，真正跳转用每一项的 index。 */
export function chapterPage(items, current, requested) {
  const size = 100
  const count = Math.ceil(items.length / size)
  const page = Math.max(0, Math.min(count - 1, requested ?? Math.floor(current / size)))
  const start = page * size
  return { page, count, size, start, rows: items.slice(start, start + size) }
}
