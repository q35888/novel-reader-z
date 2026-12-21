import React, { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { chapterAt, chapterPage, chapterRange, filterChapters, resolveChapter } from '../core/chapters.js'
import { store } from '../core/store.js'
import { Btn, Icon, Search } from './ui.jsx'

export function ChapterTab({ t, hasBook, outline, at, busy, locate, onShelf, onJump }) {
  const [query, setQuery] = useState('')
  const [requested, setRequested] = useState(null)
  const list = useRef(null)
  const currentRow = useRef(null)
  const items = outline.items
  const matches = useMemo(() => filterChapters(items, query), [items, query])
  const target = resolveChapter(items, query, matches)
  const searching = Boolean(query.trim())
  const { rows, page, count, size } = chapterPage(matches, searching ? 0 : at, requested)
  const ranges = useMemo(() => count > 1 ? Array.from({ length: count }, (_, i) =>
    chapterRange(matches, i * size, size)) : [], [matches, count, size])

  const search = text => {
    setQuery(text)
    setRequested(null)
  }
  const center = () => {
    const box = list.current
    const row = currentRow.current
    if (!box) return
    // 只滚动章节列表，避免把整个设置弹窗带到页尾。
    box.scrollTop = row ? row.offsetTop - (box.clientHeight - row.offsetHeight) / 2 : 0
  }
  const locateCurrent = () => {
    search('')
    center()
  }
  useLayoutEffect(locateCurrent, [locate])
  useLayoutEffect(() => {
    if (requested === null && !searching) center()
    else if (list.current) list.current.scrollTop = 0
  }, [items, page, at, query, requested])

  if (!hasBook) return <div className="nr-empty">{t('now.empty')}<Btn onClick={onShelf}>{t('shelf.open')}</Btn></div>
  if (outline.loading) return <div className="nr-empty" role="status">{t('library.loading')}</div>
  if (outline.error || !items.length) return (
    <div className="nr-empty" role="status">
      {outline.error || t('chapter.empty')}
      <Btn disabled={busy} onClick={() => store.refresh()}>{t('common.retry')}</Btn>
    </div>
  )

  const jump = () => { if (target >= 0 && !busy) onJump(target) }
  return (
    <div className="nr-pane">
      <div className="nr-chapter-tools">
        <Search label={t('chapter.search')} value={query} onChange={search} onEnter={jump} />
        <Btn tone="primary" disabled={busy || target < 0} onClick={jump}>{t('chapter.jump')}</Btn>
        <Btn disabled={at < 0} onClick={locateCurrent}><Icon name="target" />{t('chapter.locate')}</Btn>
      </div>
      <div className="nr-catalog">
        <div className="nr-catalog-head">
          <span className="nr-num" role="status">
            {searching ? t('chapter.matches', { count: matches.length }) : t('chapter.count', { count: items.length })}
          </span>
          {count > 1 && <div className="nr-pages">
            <Btn tone="ghost" label={t('chapter.group.prev')} title={t('chapter.group.prev')} disabled={!page}
              onClick={() => setRequested(page - 1)}><Icon name="back" /></Btn>
            <select className="nr-num" value={page} aria-label={t('chapter.group')}
              onChange={event => setRequested(Number(event.target.value))}>
              {ranges.map((range, i) => <option key={i} value={i}>
                {range ? t('chapter.range', { numbers: range[0] === range[1] ? range[0] : range.join('–') })
                  : t('chapter.group.n', { n: i + 1 })}
              </option>)}
            </select>
            <Btn tone="ghost" label={t('chapter.group.next')} title={t('chapter.group.next')} disabled={page >= count - 1}
              onClick={() => setRequested(page + 1)}><Icon name="next" /></Btn>
          </div>}
        </div>
        <div ref={list} className="nr-toc">
          {!rows.length && <div className="nr-empty">{t('chapter.noMatch')}
            <Btn onClick={locateCurrent}>{t('chapter.clear')}</Btn>
          </div>}
          {rows.map(item => {
            const position = chapterAt(items, item.index)
            const active = position === at
            return (
              <button key={item.index} type="button" ref={active ? currentRow : null}
                disabled={busy} aria-current={active ? 'location' : undefined}
                onClick={() => onJump(position)} title={item.title}>
                <span className="nr-toc-idx nr-num" aria-hidden="true">
                  {active ? <Icon name="mark" size={14} /> : position + 1}
                </span>
                <span className="nr-toc-title">{item.title || t('passage.untitled')}</span>
                {active && <span className="nr-tag">{t('chapter.current')}</span>}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
