/** 同一原文位置在三档段长中的段号不同，百分比则始终以宿主的原文偏移为准。 */
export function bookProgress(book, entry, density) {
  const saved = entry ?? book.progress
  const total = book.counts?.[density] || saved?.total || 0
  const index = Math.max(0, Math.min(total - 1, saved?.positions?.[density] ?? saved?.index ?? 0))
  const percent = Number.isFinite(saved?.percent) ? saved.percent : total > 1 ? Math.round(100 * index / (total - 1)) : 0
  return { index, total, percent }
}

/** EPUB 的书名来自元数据，两个版本可能同名。 */
export function bookChoices(books) {
  const counts = new Map()
  for (const { title } of books) counts.set(title, (counts.get(title) || 0) + 1)
  return books.map(({ title, name }) => counts.get(title) > 1 ? `${title} · ${name}` : title)
}

export function shelfBooks(books, progress, shelf, query) {
  const text = query.trim().toLowerCase()
  return books.filter(book => {
    const saved = progress[book.id] ?? book.progress
    const status = saved?.percent === 100 ? 'finished' : saved?.updatedAt || saved?.index ? 'reading' : 'unread'
    return (shelf === 'all' || status === shelf) && (!text || `${book.title} ${book.name}`.toLowerCase().includes(text))
  })
}
