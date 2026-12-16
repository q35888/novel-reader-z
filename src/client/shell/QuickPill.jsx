import React, { useEffect, useState } from 'react'
import { useStore } from '../core/useStore.js'
import { useStyle } from '../core/style.js'
import { board } from './board.js'

const ICON =
  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M2.8 3.4A1.4 1.4 0 0 1 4.2 2h2.6c.66 0 1.2.54 1.2 1.2V14H4.2a1.4 1.4 0 0 1-1.4-1.4z"/><path d="M8.2 3.2c0-.66.54-1.2 1.2-1.2h2.6c.77 0 1.4.63 1.4 1.4v9.2c0 .77-.63 1.4-1.4 1.4H8.2"/></svg>'

export function QuickPill({ t }) {
  useStyle()
  const state = useStore()
  const [open, setOpen] = useState(board.get())

  useEffect(() => board.subscribe(() => setOpen(board.get())), [])

  if (!state.settings.showDockPill) return null

  return (
    <button
      type="button"
      className="nr-pill"
      data-open={open ? 'true' : 'false'}
      aria-expanded={open}
      aria-label={t('pill.label')}
      title={t('pill.label')}
      onClick={() => board.toggle()}
      dangerouslySetInnerHTML={{ __html: ICON }}
    />
  )
}
