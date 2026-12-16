import React, { useRef, useState } from 'react'
import { api } from '../core/api.js'
import { store } from '../core/store.js'
import { useStore } from '../core/useStore.js'
import { Bar, Btn, Card } from './ui.jsx'

function percentOf(book, progress, density) {
  const total = book.counts?.[density] || progress?.total || 0
  const index = progress?.index ?? book.progress?.index ?? 0
  if (total <= 1) return index > 0 ? 100 : 0
  return Math.min(100, (index / (total - 1)) * 100)
}

export function LibraryTab({ t }) {
  const state = useStore()
  const density = state.settings.density
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const [error, setError] = useState('')
  const [openId, setOpenId] = useState('')
  const [confirmId, setConfirmId] = useState('')
  const [toc, setToc] = useState({ id: '', items: [] })

  const importFiles = async (files) => {
    const list = Array.from(files || [])
    if (!list.length) return
    setBusy(true)
    setError('')
    try {
      let last = null
      for (const file of list) last = await store.importFile(file)
      if (last?.id) await store.select(last.id)
    } catch (cause) {
      setError(cause.message || t('library.import.fail'))
    } finally {
      setBusy(false)
    }
  }

  const openToc = async (book) => {
    if (openId === book.id) {
      setOpenId('')
      return
    }
    setOpenId(book.id)
    setToc({ id: book.id, items: [] })
    try {
      const data = await api.outline(book.id, density)
      setToc({ id: book.id, items: data.chapters || [] })
    } catch (cause) {
      setError(cause.message || t('library.toc.fail'))
    }
  }

  const jump = async (book, index) => {
    try {
      await store.select(book.id)
      await store.jump(index)
      setOpenId('')
    } catch (cause) {
      setError(cause.message || t('library.toc.fail'))
    }
  }

  const remove = async (book) => {
    if (confirmId !== book.id) {
      setConfirmId(book.id)
      return
    }
    setConfirmId('')
    try {
      await store.remove(book.id)
      if (openId === book.id) setOpenId('')
    } catch (cause) {
      setError(cause.message || t('library.delete.fail'))
    }
  }

  return (
    <div className="nr-pane">
      {error ? <div className="nr-alert">{error}</div> : null}

      <div
        className="nr-drop"
        data-over={over ? 'true' : 'false'}
        data-busy={busy ? 'true' : 'false'}
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={(event) => {
          event.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault()
          setOver(false)
          importFiles(event.dataTransfer?.files)
        }}
      >
        <span>{busy ? t('library.importing') : t('library.import')}</span>
        <small>{t('library.import.hint')}</small>
        <input
          ref={inputRef}
          type="file"
          accept=".txt,.md,.markdown,.epub"
          multiple
          hidden
          onChange={(event) => {
            importFiles(event.target.files)
            event.target.value = ''
          }}
        />
      </div>

      <div style={{ height: 10 }} />

      <Card>
        {state.books.length === 0 ? (
          <div className="nr-empty">{t('library.empty')}</div>
        ) : (
          state.books.map((book) => {
            const progress = state.progress?.[book.id]
            const percent = percentOf(book, progress, density)
            const total = book.counts?.[density] || progress?.total || 0
            const index = progress?.index ?? book.progress?.index ?? 0
            const current = state.currentBookId === book.id
            const open = openId === book.id
            return (
              <React.Fragment key={book.id}>
                <div className="nr-book" data-current={current ? 'true' : 'false'} data-open={open ? 'true' : 'false'}>
                  <button type="button" className="nr-book-main" onClick={() => store.select(book.id)}>
                    <div className="nr-book-head">
                      <span className="nr-book-title">{book.title}</span>
                      {current ? <span className="nr-tag" data-tone="live">{t('library.current')}</span> : null}
                      <span className="nr-book-meta nr-num">
                        {total > 0 ? `${Math.min(index + 1, total)}/${total} · ${Math.round(percent)}%` : `${Math.round(book.bytes / 1024)} KB`}
                      </span>
                    </div>
                    <Bar percent={percent} />
                  </button>
                  <div className="nr-book-actions">
                    <Btn tone="ghost" onClick={() => openToc(book)}>
                      {t('library.toc')}
                    </Btn>
                    <Btn tone={confirmId === book.id ? 'danger' : 'ghost'} onClick={() => remove(book)}>
                      {confirmId === book.id ? t('library.delete.confirm') : t('library.delete')}
                    </Btn>
                  </div>
                </div>
                {open ? (
                  <div className="nr-toc">
                    {toc.items.length === 0 ? (
                      <div className="nr-empty">{t('library.loading')}</div>
                    ) : (
                      toc.items.map((chapter, i) => {
                        const on = index >= chapter.index && (i === toc.items.length - 1 || index < toc.items[i + 1].index)
                        return (
                          <button
                            key={`${chapter.index}-${i}`}
                            type="button"
                            data-on={on ? 'true' : 'false'}
                            onClick={() => jump(book, chapter.index)}
                          >
                            <span className="nr-toc-idx nr-num">{String(i + 1).padStart(2, '0')}</span>
                            <span>{chapter.title}</span>
                          </button>
                        )
                      })
                    )}
                  </div>
                ) : null}
              </React.Fragment>
            )
          })
        )}
      </Card>

      {state.invalid?.length ? (
        <div className="nr-note" style={{ marginTop: 8 }}>{t('library.invalid', { count: state.invalid.length })}</div>
      ) : null}
      <div style={{ height: 10 }} />
      <div className="nr-note" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {state.dir || t('library.dir')}
        </span>
        <Btn tone="ghost" onClick={() => store.refresh()}>
          {t('library.refresh')}
        </Btn>
      </div>
    </div>
  )
}
