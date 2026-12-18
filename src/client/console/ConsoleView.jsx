import React, { useEffect, useId, useMemo, useState } from 'react'
import { chapterAt } from '../core/chapters.js'
import { bookChoices, bookProgress } from '../core/library.js'
import { store } from '../core/store.js'
import { useStore } from '../core/useStore.js'
import { useStyle } from '../core/style.js'
import { LibraryTab, useBookImport } from './LibraryTab.jsx'
import { ChapterTab } from './ChapterTab.jsx'
import { StealthTab } from './StealthTab.jsx'
import { StyleTab } from './StyleTab.jsx'
import { Bar, Btn, Icon, Tabs } from './ui.jsx'

// 一次只展示当前书和段长对应的目录。切书的当帧就移除旧目录，不等请求结束。
function useOutline(state) {
  const { currentBookId, settings: { density }, libraryVersion } = state
  const key = `${currentBookId}|${density}|${libraryVersion}`
  const [result, setResult] = useState(null)
  useEffect(() => {
    if (!currentBookId) return
    let active = true
    store.outline().then(items => {
      if (active) setResult({ key, items })
    }, error => {
      if (active) setResult({ key, items: [], error: error.message })
    })
    return () => { active = false }
  }, [currentBookId, key])
  return result?.key === key ? result : { key, items: [], loading: Boolean(currentBookId) }
}

function NowReading({ t, names, current, now, outline, at, busy, onPick, onImport, onJump, onLocate }) {
  const chapter = outline.items[at]
  const title = chapter ? chapter.title || t('passage.untitled')
    : outline.loading ? t('library.loading') : outline.error ? t('library.toc.fail') : t('chapter.empty')
  return (
    <section className="nr-now" aria-label={t('now.book')}>
      <div className="nr-now-top">
        <label className="nr-pick" title={names.get(current.id)}>
          <Icon name="book" size={19} />
          <b aria-hidden="true">{names.get(current.id)}</b>
          <span aria-hidden="true"><Icon name="swap" size={15} />{t('now.change')}</span>
          <select value={current.id} disabled={busy} aria-label={t('now.switch')}
            onChange={event => event.target.value ? onPick(event.target.value) : onImport()}>
            {Array.from(names, ([id, label]) => <option key={id} value={id}>{label}</option>)}
            <option value="">＋ {t('library.import')}…</option>
          </select>
        </label>
        <span className="nr-now-meta nr-num" aria-live="polite">{now.percent}%</span>
      </div>
      <div className="nr-now-bottom">
        <button type="button" className="nr-now-chapter" onClick={onLocate} title={title}>
          <Icon name="list" /><span>{title}</span>
        </button>
        <div className="nr-nav">
          <Btn disabled={busy || at < 1} title={outline.items[at - 1]?.title} onClick={() => onJump(at - 1)}>
            <Icon name="back" size={14} />{t('chapter.prev')}
          </Btn>
          <Btn disabled={busy || at < 0 || at + 1 >= outline.items.length} title={outline.items[at + 1]?.title}
            onClick={() => onJump(at + 1)}>{t('chapter.next')}<Icon name="next" size={14} /></Btn>
        </div>
      </div>
      <Bar percent={now.percent} />
    </section>
  )
}

export function ConsoleView({ t }) {
  useStyle()
  const id = useId()
  const state = useStore()
  const [tab, setTab] = useState('library')
  const [locate, setLocate] = useState(0)
  const [pending, setPending] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const outline = useOutline(state)
  const names = useMemo(() => {
    const labels = bookChoices(state.books)
    return new Map(state.books.map((book, i) => [book.id, labels[i]]))
  }, [state.books])
  const current = state.books.find(book => book.id === state.currentBookId)
  const now = current && bookProgress(current, state.progress[current.id], state.settings.density)
  const at = current ? chapterAt(outline.items, now.index) : -1
  const busy = Boolean(pending) || state.loading

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 2600)
    return () => clearTimeout(timer)
  }, [notice])

  const perform = async (label, action) => {
    if (busy) return false
    setPending(label)
    setError('')
    setNotice('')
    try {
      const message = await action()
      if (message) setNotice(message)
      return true
    } catch (cause) {
      setError(cause.message || t('style.fail'))
      return false
    } finally {
      setPending('')
    }
  }

  const importer = useBookImport(t, perform)
  const openChapters = () => {
    setTab('chapters')
    setLocate(value => value + 1)
  }
  const pick = async (bookId, open = false) => {
    if (bookId !== current?.id) {
      const ok = await perform(t('now.switching'), async () => {
        await store.select(bookId)
        return t('now.switched')
      })
      if (!ok) return
    }
    if (open) openChapters()
  }
  const jump = async position => {
    const item = outline.items[position]
    if (!item || !current) return
    const ok = await perform(t('chapter.jumping'), async () => {
      const passage = await store.goto(current.id, item.index)
      if (!passage) throw new Error(store.state.readError || t('chapter.failed'))
      return t('chapter.jumped')
    })
    if (ok) setLocate(value => value + 1)
  }
  const saved = (tab === 'style' || tab === 'stealth') && state.saveStatus
  const status = pending || (saved === 'saving' ? t('settings.saving') : notice || (saved ? t('settings.saved') : ''))

  return (
    <div className="nr-console">
      {!state.ready && !state.error && <div className="nr-empty" role="status">{t('console.loading')}</div>}
      {importer.input}
      {current && <NowReading {...{ t, names, current, now, outline, at, busy }}
        onPick={pick} onImport={importer.browse} onJump={jump} onLocate={openChapters} />}
      <div className="nr-feedback">
        {state.ready && <div className="nr-tab-row">
          <Tabs id={id} label={t('settings.title')} value={tab} onChange={setTab} items={[
            { value: 'library', label: t('tab.shelf') },
            { value: 'chapters', label: t('library.toc') },
            { value: 'style', label: t('tab.style') },
            { value: 'stealth', label: t('tab.stealth') },
          ]} />
          <span role="status" className="nr-status" title={status}>{status}</span>
        </div>}
        {state.error && <div className="nr-alert" role="alert"><span>{state.error}</span>
          <Btn onClick={() => store.refresh()} disabled={busy}>{t('common.retry')}</Btn>
        </div>}
        {state.saveError && <div className="nr-alert" role="alert"><span>{t('settings.saveFailed')} · {state.saveError}</span>
          <Btn onClick={() => store.flushSettings()}>{t('common.retry')}</Btn>
        </div>}
        {error && <div className="nr-alert" role="alert"><span>{error}</span>
          <Btn tone="ghost" onClick={() => setError('')}>{t('common.close')}</Btn>
        </div>}
      </div>
      {state.ready &&
        <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${tab}`}>
          {tab === 'library' && <LibraryTab key={importer.version} {...{ t, state, names, busy, perform, importer }} onPick={pick} />}
          {tab === 'chapters' && <ChapterTab key={outline.key} {...{ t, outline, at, busy, locate }}
            hasBook={Boolean(current)} onShelf={() => setTab('library')} onJump={jump} />}
          {tab === 'style' && <StyleTab t={t} />}
          {tab === 'stealth' && <StealthTab t={t} />}
        </div>}
    </div>
  )
}

/** 插件列表里的一行摘要 */
export function ConsoleSummary({ t }) {
  useStyle()
  const state = useStore()
  const current = state.books.find(book => book.id === state.currentBookId)
  if (!current) return <span className="nr-note">{t('summary.empty')}</span>
  const now = bookProgress(current, state.progress[current.id], state.settings.density)
  return <span className="nr-note nr-num">
    {current.title} · {now.total > 0 ? `${now.percent}%` : `${Math.round(current.bytes / 1024)} KB`}
  </span>
}
