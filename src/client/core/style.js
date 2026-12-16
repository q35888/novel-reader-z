import { useEffect } from 'react'
import tokensCss from '../styles/tokens.css'
import consoleCss from '../styles/console.css'
import stealthCss from '../styles/stealth.css'
import shellCss from '../styles/shell.css'
import reducedMotionCss from '../styles/reduced-motion.css'

export const STYLE_ID = 'novel-reader-style'

export const CSS = [tokensCss, consoleCss, stealthCss, shellCss, reducedMotionCss].join('\n')

let refCount = 0

/** 幂等注入：已在页面上就原地刷新，开发时改样式不必重载。 */
export function ensureStyle() {
  const existing = document.getElementById(STYLE_ID)
  if (existing) {
    if (existing.textContent !== CSS) existing.textContent = CSS
    return
  }
  const el = document.createElement('style')
  el.id = STYLE_ID
  el.textContent = CSS
  document.head.appendChild(el)
}

export function retainStyle() {
  refCount += 1
  ensureStyle()
}

export function releaseStyle() {
  refCount = Math.max(0, refCount - 1)
  if (refCount === 0) document.getElementById(STYLE_ID)?.remove()
}

/** 组件用：挂载时确保样式在，卸载时按引用计数回收。 */
export function useStyle() {
  useEffect(() => {
    retainStyle()
    return () => releaseStyle()
  }, [])
}
