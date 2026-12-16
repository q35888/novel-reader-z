// 让浏览器处理中文禁则、空行和混排。每栏恰好一页，栏间留缝防止邻页露字。
export function measurePages(paragraph) {
  const { left, width } = paragraph.getBoundingClientRect()
  if (!width) return null // 老板键隐藏期间保留原位置，重新可见时再测
  const gap = parseFloat(getComputedStyle(paragraph).columnGap)
  const stride = width + gap
  const node = paragraph.firstChild
  const pages = [{ offset: 0, x: 0 }]
  if (!node || paragraph.scrollWidth <= Math.ceil(width)) return pages

  // 二分每栏的首字，只读已排版的 Range，不在测量循环里反复改 DOM。
  const range = document.createRange()
  const columnAt = (i) => {
    range.setStart(node, i)
    range.setEnd(node, i + 1)
    const rect = range.getBoundingClientRect()
    return Math.max(0, Math.floor((rect.left - left + gap / 2) / stride))
  }
  const text = node.data
  const last = columnAt(text.length - 1)
  let start = 0
  for (let column = 1; column <= last; column++) {
    let low = start, high = text.length - 1
    while (low < high) {
      const mid = (low + high) >>> 1
      if (columnAt(mid) < column) low = mid + 1
      else high = mid
    }
    start = low
    const leading = text.slice(start).search(/\S/)
    if (leading < 0) break
    const first = start + leading
    column = Math.max(column, columnAt(first))
    pages.push({ offset: first, x: column * stride })
  }
  return pages
}
