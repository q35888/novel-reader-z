import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useStyle } from '../core/style.js'
import { ConsoleView } from '../console/ConsoleView.jsx'
import { board } from './board.js'

const GEOM_KEY = 'novel-reader.panel'

function clampGeom(x, y, width) {
  const maxX = Math.max(8, window.innerWidth - width - 8)
  const maxY = Math.max(44, window.innerHeight - 96)
  return {
    x: Math.min(maxX, Math.max(8, x)),
    y: Math.min(maxY, Math.max(44, y)),
  }
}

function defaultGeom() {
  const width = Math.min(484, window.innerWidth - 20)
  return clampGeom(window.innerWidth - width - 24, window.innerHeight - Math.min(600, window.innerHeight * 0.74) - 40, width)
}

function readGeom() {
  try {
    const raw = JSON.parse(localStorage.getItem(GEOM_KEY) || 'null')
    if (raw && Number.isFinite(raw.x) && Number.isFinite(raw.y)) return raw
  } catch {
    // 存的东西坏了就当没有
  }
  return null
}

export function QuickBoard({ t }) {
  useStyle()
  const [open, setOpen] = useState(board.get())
  const [geom, setGeom] = useState(() => readGeom() || defaultGeom())
  const panelRef = useRef(null)
  const dragRef = useRef(null)
  const geomRef = useRef(geom)
  geomRef.current = geom

  useEffect(() => board.subscribe(() => setOpen(board.get())), [])

  useEffect(() => {
    if (!open) return
    const onKey = (event) => {
      if (event.key === 'Escape' && !event.defaultPrevented && !event.isComposing) board.toggle(false)
    }
    const onPointer = (event) => {
      const target = event.target
      if (!(target instanceof Element)) return
      if (panelRef.current?.contains(target)) return
      if (target.closest('.nr-pill')) return
      board.toggle(false)
    }
    const onResize = () => {
      setGeom((current) => {
        const width = panelRef.current?.offsetWidth || 420
        return clampGeom(current.x, current.y, width)
      })
    }
    // 搜索框优先用 Esc 清空文字，未消费的按键才关面板。
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer, true)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer, true)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  useLayoutEffect(() => {
    const width = panelRef.current?.offsetWidth || 420
    setGeom((current) => clampGeom(current.x, current.y, width))
  }, [open])

  if (!open) return null

  const startDrag = (event) => {
    if (event.button !== 0) return
    if (event.target instanceof Element && event.target.closest('button')) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { dx: event.clientX - geom.x, dy: event.clientY - geom.y }
  }

  const moveDrag = (event) => {
    if (!dragRef.current) return
    const width = panelRef.current?.offsetWidth || 420
    const next = clampGeom(event.clientX - dragRef.current.dx, event.clientY - dragRef.current.dy, width)
    geomRef.current = next
    setGeom(next)
  }

  const endDrag = () => {
    if (!dragRef.current) return
    dragRef.current = null
    try {
      localStorage.setItem(GEOM_KEY, JSON.stringify(geomRef.current))
    } catch {
      // 隐私模式下写不了 localStorage，不影响使用
    }
  }

  return (
    <div className="nr-panel" role="dialog" aria-label={t('panel.title')} style={{ left: geom.x, top: geom.y }} ref={panelRef}>
      <header
        className="nr-panel-head"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <span className="nr-panel-title">{t('panel.title')}</span>
        <div className="nr-tools">
          <button type="button" className="nr-ic" aria-label={t('common.close')} onClick={() => board.toggle(false)}>
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
              <path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6" />
            </svg>
          </button>
        </div>
      </header>
      <div className="nr-panel-body">
        <ConsoleView t={t} />
      </div>
    </div>
  )
}
