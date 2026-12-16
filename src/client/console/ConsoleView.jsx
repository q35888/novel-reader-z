import React, { useState } from 'react'
import { useStore } from '../core/useStore.js'
import { useStyle } from '../core/style.js'
import { LibraryTab } from './LibraryTab.jsx'
import { StealthTab } from './StealthTab.jsx'
import { StyleTab } from './StyleTab.jsx'
import { Bar, Tabs } from './ui.jsx'

/** 进度条目由宿主按字数算出百分比，缺字段时才自己估。 */
function progressOf(book, entry, density) {
  const total = entry?.total || book?.counts?.[density] || book?.progress?.total || 0
  const index = entry?.index ?? book?.progress?.index ?? 0
  const percent = Number.isFinite(entry?.percent)
    ? entry.percent
    : total > 1
      ? Math.round((index / (total - 1)) * 100)
      : 0
  return { total, index, percent }
}

export function ConsoleView({ t }) {
  useStyle()
  const state = useStore()
  const [tab, setTab] = useState('library')
  const density = state.settings.density
  const current = state.books.find((book) => book.id === state.currentBookId)
  const now = current ? progressOf(current, state.progress?.[current.id], density) : null

  return (
    <div className="nr-console">
      {state.error ? <div className="nr-alert">{state.error}</div> : null}

      {current ? (
        <div className="nr-now">
          <div className="nr-now-top">
            <span className="nr-now-title">{current.title}</span>
            <span className="nr-now-meta nr-num">
              {now.total > 0 ? `${Math.min(now.index + 1, now.total)}/${now.total} · ${now.percent}%` : ''}
            </span>
          </div>
          <Bar percent={now.percent} />
        </div>
      ) : (
        <div className="nr-now" data-empty="true">
          <span className="nr-now-hint">{state.ready ? t('now.empty') : t('console.loading')}</span>
        </div>
      )}

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { value: 'library', label: t('tab.library') },
          { value: 'stealth', label: t('tab.stealth') },
          { value: 'style', label: t('tab.style') },
        ]}
      />

      <div key={tab}>
        {tab === 'library' ? <LibraryTab t={t} /> : null}
        {tab === 'stealth' ? <StealthTab t={t} /> : null}
        {tab === 'style' ? <StyleTab t={t} /> : null}
      </div>
    </div>
  )
}

/** 插件列表里的一行摘要 */
export function ConsoleSummary({ t }) {
  useStyle()
  const state = useStore()
  const current = state.books.find((book) => book.id === state.currentBookId)
  if (!current) return <span className="nr-note">{t('summary.empty')}</span>
  const now = progressOf(current, state.progress?.[current.id], state.settings.density)
  return (
    <span className="nr-note nr-num">
      {current.title} · {now.total > 0 ? `${now.percent}%` : `${Math.round(current.bytes / 1024)} KB`}
    </span>
  )
}
