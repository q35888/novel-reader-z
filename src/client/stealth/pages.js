function isHighSurrogate(code) {
  return code >= 0xd800 && code <= 0xdbff
}

function isLowSurrogate(code) {
  return code >= 0xdc00 && code <= 0xdfff
}

/** 把索引对齐到完整的 UTF-16 字符边界，避免撕裂 Emoji 或生僻字代理对。 */
function charSpan(text, index) {
  let start = Math.max(0, Math.min(text.length - 1, index))
  if (start > 0 && isLowSurrogate(text.charCodeAt(start)) && isHighSurrogate(text.charCodeAt(start - 1))) {
    start -= 1
  }
  let end = start + 1
  if (end < text.length && isHighSurrogate(text.charCodeAt(start)) && isLowSurrogate(text.charCodeAt(end))) {
    end += 1
  }
  return [start, end]
}

// 让浏览器处理中文禁则、空行和混排。每栏恰好一页，栏间留缝防止邻页露字。
export function measurePages(paragraph) {
  const { left, width } = paragraph.getBoundingClientRect()
  if (!width) return null // 老板键隐藏期间保留原位置，重新可见时再测
  const rawGap = parseFloat(getComputedStyle(paragraph).columnGap)
  const gap = Number.isFinite(rawGap) ? rawGap : 0
  const stride = width + gap
  const node = paragraph.firstChild
  const pages = [{ offset: 0, x: 0 }]
  if (!node || node.nodeType !== 3 || !node.data.length || stride <= 0) return pages
  if (paragraph.scrollWidth <= Math.ceil(width)) return pages

  // 二分每栏的首字，只读已排版的 Range，不在测量循环里反复改 DOM。
  const range = document.createRange()
  const text = node.data
  const columnAt = (i) => {
    const [start, end] = charSpan(text, i)
    range.setStart(node, start)
    range.setEnd(node, end)
    const rect = range.getBoundingClientRect()
    return Math.max(0, Math.floor((rect.left - left + gap / 2) / stride))
  }
  const last = columnAt(text.length - 1)
  let start = 0
  for (let column = 1; column <= last; column++) {
    let low = start, high = text.length - 1
    while (low < high) {
      const mid = (low + high) >>> 1
      if (columnAt(mid) < column) low = mid + 1
      else high = mid
    }
    start = charSpan(text, low)[0]
    const leading = text.slice(start).search(/\S/)
    if (leading < 0) break
    const first = charSpan(text, start + leading)[0]
    column = Math.max(column, columnAt(first))
    pages.push({ offset: first, x: column * stride })
  }
  return pages
}
