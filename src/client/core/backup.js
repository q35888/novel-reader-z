import { BOOK_EXTS } from '../../shared/defaults.js'
import { t } from './i18n.js'

// 缺少原书时没有本机 id；与宿主相同，按文件名的 UTF-8 字节生成 base64url。
function bookId(name) {
  let bytes = ''
  for (const byte of new TextEncoder().encode(name)) bytes += String.fromCharCode(byte)
  return btoa(bytes).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

/** 只读估算。带正文的旧备份还需宿主实际解析，最终以恢复回执为准。 */
export function previewRestore(backup, state) {
  if (backup?.format !== 'novel-reader-backup' || !Array.isArray(backup.books)) {
    throw new Error(t('backup.invalid'))
  }
  const local = new Map(state.books.map(book => [book.name, book.id]))
  const invalid = new Set(state.invalid?.map(book => book.name))
  const seen = new Set()
  const result = { added: 0, merged: 0, skipped: 0, kept: 0 }
  for (const entry of backup.books) {
    const name = entry?.name
    if (typeof name !== 'string' || name.length > 1024 || /[/\\\0]/.test(name) || seen.has(name) ||
      !BOOK_EXTS.some(ext => name.toLowerCase().endsWith(ext))) throw new Error(t('backup.invalid'))
    seen.add(name)
    if (!local.has(name)) {
      if (invalid.has(name) || typeof entry.data !== 'string' || !entry.data) {
        result.skipped++
        continue
      }
      result.added++
    }
    const id = local.get(name) ?? bookId(name)
    const incoming = backup.progress?.[id]
    if (typeof incoming?.index !== 'number' || !Number.isFinite(incoming.index) || incoming.index < 0) continue
    const saved = state.progress[id]
    if (!saved || Number(incoming.updatedAt || 0) > Number(saved.updatedAt || 0)) result.merged++
    else result.kept++
  }
  return result
}
