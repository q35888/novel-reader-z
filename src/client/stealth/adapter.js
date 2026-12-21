/**
 * 隐蔽挂载器：只在用户主动展开（按住 Option 点击 / 直接点击）时，
 * 把阅读块接到工具行或思考行的正文后面。普通点击原样交给宿主。
 */
import { regionOfTool } from '../../shared/defaults.js'
import { releaseStyle, retainStyle } from '../core/style.js'
import { store } from '../core/store.js'
import { board } from '../shell/board.js'
import { ReadingBlock } from './ReadingBlock.js'

const ROW = '[data-disclosure-row]'
const AREA = '[data-tool], [data-variant="think"]'
const OWN = '[data-novel-reader]'
/** 等展开动画的兜底帧数（约 0.7s）。 */
const OPEN_TRIES = 42

function areaOf(node) {
  const area = node.closest?.(AREA)
  if (!area) return null
  return { area, kind: area.hasAttribute('data-tool') ? 'tool' : 'think' }
}

function regionOf({ area, kind }) {
  if (kind === 'think') return 'think'
  return regionOfTool(area.getAttribute('data-tool') || '')
}

function isEditing(node) {
  const target = node instanceof HTMLElement ? node : null
  if (!target) return false
  if (target.isContentEditable) return true
  return Boolean(target.closest('.nr-console, input, textarea, select, [contenteditable="true"]'))
}

/**
 * @param {{ t: (key: string) => string }} options
 * @returns {() => void} dispose
 */
export function installStealth({ t }) {
  retainStyle()
  store.load()

  let active = null
  let activeArea = null
  let lastArea = null
  let observer = null
  let frame = 0
  let openFrame = 0
  let openTries = 0
  let bossHidden = false
  let disposed = false

  const cancelWait = () => {
    if (openFrame) {
      cancelAnimationFrame(openFrame)
      openFrame = 0
    }
  }

  const setBossHidden = (next) => {
    bossHidden = next
    document.documentElement.classList.toggle('nr-boss-hide', bossHidden)
  }

  const teardown = (remember = true) => {
    cancelWait()
    if (observer) {
      observer.disconnect()
      observer = null
    }
    if (active) {
      lastArea = activeArea
      active.destroy()
      active = null
      activeArea = null
    } else if (!remember) {
      lastArea = null
    }
  }

  const watch = (area) => {
    observer?.disconnect()
    observer = new MutationObserver((mutations) => {
      if (active && mutations.every((m) => active.root.contains(m.target))) return
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        if (disposed || !active) return
        if (!area.isConnected) {
          teardown(false)
          return
        }
        const open = area.querySelector(`${ROW}[aria-expanded="true"]`)
        if (!open) {
          teardown()
          return
        }
        // React 重排子节点时把阅读块挪回末尾，保持「跟在原文后面」
        if (active.root.parentNode !== area || area.lastElementChild !== active.root) {
          area.append(active.root)
        }
      })
    })
    observer.observe(area, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-expanded'] })
  }

  const mount = (area, kind) => {
    if (disposed) return
    const continueOnReopen = store.state.settings.continueOnReopen
    const advanceOnOpen = continueOnReopen && lastArea === area && Boolean(lastArea)
    teardown(false)
    activeArea = area
    active = new ReadingBlock({
      area,
      kind,
      t,
      advanceOnOpen,
      onClose: () => teardown(),
    })
    active.mount()
    watch(area)
  }

  const waitForOpen = (area, kind) => {
    cancelWait()
    openTries = 0
    const tick = () => {
      openFrame = 0
      if (disposed) return
      if (!area.isConnected) return
      if (area.querySelector(`${ROW}[aria-expanded="true"]`)) {
        mount(area, kind)
        return
      }
      openTries += 1
      if (openTries < OPEN_TRIES) openFrame = requestAnimationFrame(tick)
    }
    openFrame = requestAnimationFrame(tick)
  }

  const onClick = (event) => {
    if (!event.isTrusted || disposed || bossHidden) return
    const settings = store.state.settings
    if (!settings.enabled) return
    const target = event.target instanceof Element ? event.target : null
    if (!target || target.closest(OWN)) return

    const row = target.closest(ROW)
    if (!row) return
    const info = areaOf(row)
    if (!info) return
    if (!settings.regions[regionOf(info)]) return
    if (settings.trigger === 'alt' && !event.altKey) return

    // 同一块已挂着：再按一次 Option 点击即收起/展开
    if (active && activeArea === info.area) {
      active.setHidden(!active.hidden)
      return
    }
    if (row.getAttribute('aria-expanded') === 'false') waitForOpen(info.area, info.kind)
    else mount(info.area, info.kind)
  }

  const onKeyDown = (event) => {
    if (disposed) return
    const settings = store.state.settings
    // 用物理键位：中文输入法或非拉丁布局下 event.key 不是 h
    // 限定仅 Option/Alt，避免误劫持 macOS 的 Cmd+Option+H（隐藏其他应用）
    if (
      settings.bossKey &&
      event.altKey &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.isComposing &&
      event.code === 'KeyH'
    ) {
      event.preventDefault()
      setBossHidden(!bossHidden)
      return
    }
    if (bossHidden || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
    if (isEditing(event.target) || event.isComposing) return
    if (!active || active.hidden) return

    const engaged =
      active.root.matches(':hover') ||
      active.root.contains(document.activeElement) ||
      document.activeElement === active.root
    if (!engaged) return

    if (event.key === 'ArrowRight' || event.key === 'n' || event.key === 'N') {
      event.preventDefault()
      active.step(1)
    } else if (event.key === 'ArrowLeft' || event.key === 'p' || event.key === 'P') {
      event.preventDefault()
      active.step(-1)
    } else if (event.code === 'Space' && !(document.activeElement instanceof HTMLButtonElement)) {
      event.preventDefault()
      active.step(event.shiftKey ? -1 : 1)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      active.close()
    }
  }

  const onBlur = () => {
    if (!store.state.settings.hideOnBlur) return
    if (active) active.setHidden(true)
    if (board.get()) board.toggle(false)
  }

  const unsubscribe = store.subscribe(() => {
    if (!store.state.settings.bossKey && bossHidden) setBossHidden(false)
    if (!active) return
    active.syncSettings()
    if (!store.state.settings.enabled) active.setHidden(true)
  })

  document.addEventListener('click', onClick, true)
  document.addEventListener('keydown', onKeyDown, true)
  window.addEventListener('blur', onBlur)

  return () => {
    disposed = true
    unsubscribe()
    document.removeEventListener('click', onClick, true)
    document.removeEventListener('keydown', onKeyDown, true)
    window.removeEventListener('blur', onBlur)
    if (frame) cancelAnimationFrame(frame)
    cancelWait()
    teardown(false)
    setBossHidden(false)
    releaseStyle()
  }
}
