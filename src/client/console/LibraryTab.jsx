import React, { useEffect, useId, useRef, useState } from 'react'
import { BOOK_EXTS } from '../../shared/defaults.js'
import { bookProgress, shelfBooks } from '../core/library.js'
import { store } from '../core/store.js'
import { BackupCard } from './BackupCard.jsx'
import { Btn, Card, Icon, Search, Segmented } from './ui.jsx'

/** 在目录的换书菜单和书架拖放区使用同一个导入流程。 */
export function useBookImport(t, perform) {
  const inputRef = useRef(null)
  const [version, setVersion] = useState(0)
  const importFiles = files => {
    const list = Array.from(files || [])
    if (!list.length) return
    perform(t('library.importing'), async () => {
      let last = null
      let count = 0
      const errors = []
      for (const file of list) {
        try {
          last = await store.importFile(file)
          count++
        } catch (cause) {
          errors.push(`${file.name} · ${cause.message || t('library.import.fail')}`)
        }
      }
      if (count) setVersion(value => value + 1)
      if (last?.id && last.id !== store.state.currentBookId) await store.select(last.id)
      const result = t('library.imported', { count })
      if (errors.length) throw new Error([result, ...errors].join('\n'))
      return result
    })
  }
  const input = <input ref={inputRef} type="file" accept={BOOK_EXTS.join(',')} multiple hidden
    onChange={event => { importFiles(event.target.files); event.target.value = '' }} />
  return { input, version, importFiles, browse: () => inputRef.current?.click() }
}

export function LibraryTab({ t, state, names, onPick, busy, perform, importer }) {
  const managementId = useId()
  const [managing, setManaging] = useState(false)
  const [shelf, setShelf] = useState('all')
  const [query, setQuery] = useState('')
  const [over, setOver] = useState(false)
  const [confirmId, setConfirmId] = useState('')
  const books = shelfBooks(state.books, state.progress, shelf, query)
  const empty = !state.books.length

  useEffect(() => setConfirmId(''), [state.currentBookId])
  const reset = () => {
    setShelf('all')
    setQuery('')
    setConfirmId('')
  }

  const refresh = () => perform(t('console.loading'), async () => {
    setConfirmId('')
    const next = await store.refresh()
    if (!next.error) return t('shelf.refreshed')
  })

  const remove = id => perform(t('library.deleting'), async () => {
    await store.remove(id)
    setConfirmId('')
    return t('library.deleted')
  })

  return (
    <div className="nr-pane nr-library"
      onDragOver={event => {
        if (!event.dataTransfer.types.includes('Files')) return
        event.preventDefault()
        event.stopPropagation()
        event.dataTransfer.dropEffect = busy ? 'none' : 'copy'
        setOver(!busy)
      }}
      onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOver(false) }}
      onDrop={event => {
        if (!event.dataTransfer.types.includes('Files')) return
        event.preventDefault()
        event.stopPropagation()
        setOver(false)
        if (!busy) importer.importFiles(event.dataTransfer.files)
      }}>
      {over && <div className="nr-drop-overlay" role="status">
        <Icon name="upload" size={22} /><strong>{t('shelf.drop')}</strong>
        <span>{t('library.import.hint')}</span>
      </div>}
      <div className="nr-shelf-tools">
        {empty ? <span className="nr-note">{t('library.empty')}</span> :
          <Segmented value={shelf} label={t('shelf.choose')}
            onChange={value => { setShelf(value); setConfirmId('') }}
            options={[
              { value: 'all', label: t('shelf.all', { count: state.books.length }) },
              { value: 'reading', label: t('shelf.reading') },
              { value: 'unread', label: t('shelf.unread') },
              { value: 'finished', label: t('shelf.finished') },
            ]} />}
        <div className="nr-shelf-actions">
          {!empty && <Search label={t('shelf.search')} value={query}
            onChange={value => { setQuery(value); setConfirmId('') }} />}
          <Btn tone="ghost" disabled={busy} label={t('library.refresh')} title={t('library.refresh')} onClick={refresh}>
            <Icon name="refresh" />
          </Btn>
          <button type="button" className="nr-btn" data-tone="ghost" title={t('shelf.manage')}
            aria-label={managing ? t('shelf.done') : t('shelf.manage')} aria-expanded={managing}
            aria-controls={managing ? managementId : undefined} disabled={busy}
            onClick={() => { setManaging(!managing); setConfirmId('') }}>
            {managing ? t('shelf.done') : t('shelf.manage.short')}
          </button>
          {!empty && <Btn tone="primary" label={t('library.import')} title={t('library.import.hint')}
            disabled={busy} onClick={importer.browse}><Icon name="add" />{t('shelf.add')}</Btn>}
        </div>
      </div>
      {empty ? <div className="nr-first-book">
        <Icon name="book" size={30} />
        <Btn tone="primary" disabled={busy} onClick={importer.browse}><Icon name="add" />{t('library.import')}</Btn>
        <span>{t('library.import.hint')}</span>
      </div> :
        <Card>
          <div className="nr-books">
            {!books.length && <div className="nr-empty">{query ? t('shelf.noMatch') : t('shelf.empty')}
              <Btn onClick={reset}>{t('shelf.reset')}</Btn>
            </div>}
            {books.map(book => {
              const { index, total, percent } = bookProgress(book, state.progress[book.id], state.settings.density)
              const current = book.id === state.currentBookId
              const title = names.get(book.id)
              const ext = book.ext.replace(/^\./, '').toUpperCase()
              const progress = total ? t('shelf.progress', { index: index + 1, total, percent }) : `${Math.round(book.bytes / 1024)} KB`
              const clamped = Math.min(100, Math.max(0, percent || 0))
              return (
                <div key={book.id} className="nr-book" data-current={current}>
                  <div className="nr-book-row">
                    <button type="button" className="nr-book-main" title={book.name} disabled={busy}
                      aria-current={current || undefined} onClick={() => onPick(book.id, current)}
                      aria-label={`${current ? t('library.toc') : t('shelf.select')} · ${title} · ${progress}`}>
                      <span className="nr-book-cover" aria-hidden="true"><Icon name="mark" size={14} /></span>
                      <span className="nr-book-info">
                        <span className="nr-book-head">
                          <span className="nr-book-title">{title}</span>
                          {current && <span className="nr-tag">{t('shelf.current')}</span>}
                        </span>
                        <span className="nr-book-meta nr-num">
                          <span className="nr-ext-badge">{ext}</span>
                          <span className="nr-book-progress-text">{progress}</span>
                        </span>
                        <span className="nr-book-meter" data-done={clamped >= 100 ? 'true' : 'false'} aria-hidden="true">
                          <i style={{ width: `${clamped}%` }} />
                        </span>
                      </span>
                    </button>
                    <div className="nr-book-actions">
                      {!current && <Btn disabled={busy} label={`${t('shelf.select')} · ${title}`}
                        onClick={() => onPick(book.id)}>{t('shelf.select')}</Btn>}
                      <Btn disabled={busy} label={`${t('library.toc')} · ${title}`}
                        onClick={() => onPick(book.id, true)}>{t('library.toc')}</Btn>
                      {managing && <Btn tone="ghost" title={t('library.delete')} label={t('shelf.remove', { title })}
                        disabled={busy} onClick={() => setConfirmId(confirmId === book.id ? '' : book.id)}>
                        <Icon name="trash" />
                      </Btn>}
                    </div>
                  </div>
                  {managing && confirmId === book.id && <div className="nr-confirm" role="group" aria-label={t('library.delete.confirm')}>
                    <span>{t('shelf.warning', { name: book.name })}</span>
                    <Btn disabled={busy} onClick={() => setConfirmId('')}>{t('common.cancel')}</Btn>
                    <Btn disabled={busy} tone="danger" onClick={() => remove(book.id)}>{t('library.delete.confirm')}</Btn>
                  </div>}
                </div>
              )
            })}
          </div>
        </Card>}
      {state.invalid?.length > 0 && (
        <div className="nr-note">
          <div>{t('library.invalid', { count: state.invalid.length })}</div>
          {state.invalid.map((item) => (
            <div key={item.name}>{item.name}{item.error ? ` · ${item.error}` : ''}</div>
          ))}
        </div>
      )}
      {managing && <section id={managementId} className="nr-shelf-management" aria-label={t('shelf.manage')}>
        {state.dir && <div className="nr-library-dir">
          <Icon name="folder" /><span>{t('library.dir')}</span><bdi dir="ltr">{state.dir}</bdi>
        </div>}
        <BackupCard {...{ t, busy, perform, state }} />
      </section>}
    </div>
  )
}
