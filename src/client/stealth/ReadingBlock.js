/**
 * 嵌在工具行下面的一段书：原生 DOM 手写，避免和宿主的 React 树纠缠。
 * 内容由共享 store 驱动，阅读页、浮层和这里始终停在同一个位置。
 */
import { fontStack } from '../../shared/fonts.js'
import { formatPassageText } from '../../shared/typography.js'
import { store } from '../core/store.js'
import { board } from '../shell/board.js'
import { measurePages } from './pages.js'

// 只保留当前段的轻量元信息，避免长期持有整段正文字符串。
let bookmark

function passageSignature(passage) {
  const text = passage.text || ''
  return {
    bookId: passage.bookId,
    density: passage.density,
    index: passage.index,
    textLen: text.length,
    head: text.slice(0, 16),
    tail: text.slice(-16),
  }
}

function samePassage(mark, passage) {
  if (!mark || !passage) return false
  const text = passage.text || ''
  return mark.bookId === passage.bookId
    && mark.density === passage.density
    && mark.index === passage.index
    && mark.textLen === text.length
    && mark.head === text.slice(0, 16)
    && mark.tail === text.slice(-16)
}

const ICONS = {
  book: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 3.2A1.2 1.2 0 0 1 3.7 2h3.1c.6 0 1.1.5 1.1 1.1V14H3.7a1.2 1.2 0 0 1-1.2-1.2z"/><path d="M8 3.1c0-.6.5-1.1 1.1-1.1h3.1c.66 0 1.2.54 1.2 1.2v9.6c0 .66-.54 1.2-1.2 1.2H8"/></svg>',
  log: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5l3.2 3L4 11M8.8 11H12"/></svg>',
  prev: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M9.8 4L5.8 8l4 4"/></svg>',
  next: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M6.2 4l4 4-4 4"/></svg>',
  close:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6"/></svg>',
}

function el(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

export class ReadingBlock {
  /**
   * @param {{ area: Element, kind: 'tool'|'think', t: (key: string) => string,
   *   advanceOnOpen?: boolean, onClose?: () => void }} options
   */
  constructor({ area, kind, t, advanceOnOpen = false, onClose }) {
    this.area = area
    this.kind = kind
    this.t = t
    this.advanceOnOpen = advanceOnOpen
    this.onClose = onClose
    this.passage = null
    this.hidden = false
    this.destroyed = false
    this.busy = false
    this.pages = []
    this.page = 0
    this.markKind = ''
    this.root = this.build()
  }

  build() {
    const root = el('div', 'nr-block')
    root.tabIndex = -1
    root.dataset.novelReader = '1'
    this.root = root

    const bar = el('div', 'nr-bar')
    this.markNode = el('span', 'nr-mark')
    this.labelNode = el('span', 'nr-label')
    this.titleNode = el('b', 'nr-title')
    this.sepNode = el('span', 'nr-sep', '·')
    this.chapterNode = el('span', 'nr-chapter')
    this.labelNode.append(this.titleNode, this.sepNode, this.chapterNode)
    // 书名模式下点按标题可直接打开快捷面板调字体/目录，日志与隐藏模式完全不暴露入口
    this.labelNode.addEventListener('click', (event) => {
      if (store.state.settings.disguise !== 'subtle') return
      event.preventDefault()
      event.stopPropagation()
      board.toggle()
    })
    this.countNode = el('span', 'nr-count nr-num')
    this.pageNode = el('span', 'nr-page nr-num')
    this.pageNode.setAttribute('aria-live', 'polite')
    const tools = el('div', 'nr-tools')
    this.prevBtn = this.button('prev', 'passage.prev', () => this.step(-1))
    this.nextBtn = this.button('next', 'passage.next', () => this.step(1))
    const toolsSep = el('span', 'nr-tools-sep')
    toolsSep.setAttribute('aria-hidden', 'true')
    this.closeBtn = this.button('close', 'passage.close', () => this.close())
    tools.append(this.prevBtn, this.nextBtn, toolsSep, this.closeBtn)
    this.progressFill = el('i')
    const progress = el('div', 'nr-bar-progress')
    progress.append(this.progressFill)
    bar.append(this.markNode, this.labelNode, this.countNode, this.pageNode, tools, progress)

    const body = el('div', 'nr-body')
    this.textNode = el('p', 'nr-text')
    body.append(this.textNode)

    this.toast = el('div', 'nr-toast')
    this.toast.setAttribute('role', 'status')
    bar.prepend(this.toast)
    root.append(bar, body)
    this.bar = bar
    this.body = body
    this.applyLook()
    return root
  }

  button(icon, key, onClick) {
    const node = el('button', 'nr-ic')
    node.type = 'button'
    node.dataset.key = key
    node.setAttribute('aria-label', this.t(key))
    node.title = this.t(key)
    node.innerHTML = ICONS[icon]
    node.addEventListener('click', (event) => {
      event.preventDefault()
      event.stopPropagation()
      onClick()
    })
    return node
  }

  /** 字号、行距、字距、墨色、字体与伪装抬头都走 CSS 变量，改设置不必重建 DOM。 */
  applyLook() {
    const settings = store.state.settings
    this.root.dataset.disguise = settings.disguise
    this.root.dataset.ink = settings.inkTone || 'soft'
    this.root.style.setProperty('--nr-fs', `${settings.fontSize}px`)
    this.root.style.setProperty('--nr-lh', String(settings.lineHeight))
    this.root.style.setProperty('--nr-ls', `${settings.letterSpacing ?? 0.01}em`)
    this.root.style.setProperty('--nr-font', fontStack(settings))
    this.root.style.setProperty('--nr-rows', { short: 7, medium: 11, long: 15 }[settings.density])
    if (this.markNode) {
      const nextMark = settings.disguise === 'log' ? 'log' : 'book'
      if (this.markKind !== nextMark) {
        this.markKind = nextMark
        this.markNode.innerHTML = ICONS[nextMark]
      }
    }
    if (this.labelNode) {
      const interactive = settings.disguise === 'subtle'
      this.labelNode.dataset.interactive = interactive ? 'true' : 'false'
      this.labelNode.title = interactive ? this.t('passage.openPanel') : ''
    }
  }

  syncLabels() {
    for (const node of this.root.querySelectorAll('.nr-ic[data-key]')) {
      node.setAttribute('aria-label', this.t(node.dataset.key))
      node.title = this.t(node.dataset.key)
    }
    if (this.labelNode && store.state.settings.disguise === 'subtle') {
      this.labelNode.title = this.t('passage.openPanel')
    }
  }

  mount() {
    this.area.append(this.root)
    this.renderSkeleton()
    this.syncButtons()
    this.resizeFrame = 0
    this.resize = new ResizeObserver(() => {
      if (this.resizeFrame || this.destroyed) return
      this.resizeFrame = requestAnimationFrame(() => {
        this.resizeFrame = 0
        this.paginate()
      })
    })
    this.resize.observe(this.body)
    this.onFonts = () => this.paginate()
    document.fonts.addEventListener('loadingdone', this.onFonts)
    this.unsubscribe = store.subscribe(() => this.onStore())
    this.load().then(passage => {
      if (this.advanceOnOpen && passage && passage === this.passage) this.step(1)
    })
    return this
  }

  renderSkeleton() {
    this.body.replaceChildren()
    const skeleton = el('div', 'nr-skeleton')
    skeleton.append(el('span'), el('span'), el('span'))
    this.body.append(skeleton)
    this.titleNode.textContent = this.t('passage.loading')
    this.sepNode.textContent = ''
    this.chapterNode.textContent = ''
    this.countNode.textContent = ''
    this.progressFill.style.width = '0%'
  }

  async load() {
    if (!store.state.currentBookId) {
      this.showMessage(this.t('passage.empty'))
      return
    }
    const passage = await store.read()
    // 请求失效时返回空；错误和空书架由订阅者按最新状态绘制。
    if (this.destroyed || !passage || passage !== store.state.passage) return
    if (passage !== this.passage) this.applyPassage(passage)
    return passage
  }

  async step(delta) {
    if (this.destroyed || this.busy || store.state.reading || !this.passage || !this.pages.length) return
    if (delta < 0 ? this.prevBtn.disabled : this.nextBtn.disabled) return
    this.toast.dataset.show = 'false'
    if (this.pages[this.page + delta]) {
      this.showPage(this.page + delta)
      return
    }
    this.busy = true
    this.backwards = delta < 0
    const focused = document.activeElement
    this.syncButtons()
    try {
      // 成功由 onStore 统一渲染。失败时保留正在读的页，原位即可重试。
      await store.step(delta)
      if (!this.destroyed && store.state.readError) this.flash(this.t('passage.error'))
    } finally {
      this.backwards = false
      this.busy = false
      if (!this.destroyed) {
        this.syncButtons()
        if (document.activeElement === this.root && this.bar.contains(focused) && !focused.disabled) {
          focused.focus({ preventScroll: true })
        }
      }
    }
  }

  applyPassage(passage) {
    const previous = this.passage
    this.passage = passage
    this.pages = []
    this.anchor = samePassage(bookmark, passage) ? bookmark.offset : 0
    if (this.backwards && previous?.bookId === passage.bookId && passage.index === previous.index - 1) {
      this.anchor = Infinity
    }
    this.renderBody()
    this.renderHeader()
    this.paginate()
  }

  renderBody() {
    const passage = this.passage
    const settings = store.state.settings
    this.textNode.dataset.empty = passage.text ? 'false' : 'true'
    this.textNode.textContent = passage.text
      ? formatPassageText(passage.text, {
          textIndent: settings.textIndent,
          startsParagraph: passage.startsParagraph,
        })
      : this.t('passage.end')
    if (!this.textNode.isConnected) this.body.replaceChildren(this.textNode)
  }

  paginate() {
    if (!this.passage || this.destroyed) return
    const pages = measurePages(this.textNode)
    if (!pages) return
    this.pages = pages
    const index = Math.max(0, pages.findLastIndex(page => page.offset <= this.anchor))
    this.showPage(index, this.anchor === Infinity)
  }

  showPage(index, remember = true) {
    this.page = index
    const page = this.pages[index]
    if (remember) this.anchor = page.offset
    bookmark = { ...passageSignature(this.passage), offset: this.anchor }
    this.textNode.style.transform = `translateX(${-page.x}px)`
    this.syncButtons()
  }

  renderHeader() {
    const passage = this.passage
    const settings = store.state.settings
    const counter = `${passage.index + 1}/${passage.total}`
    if (settings.disguise === 'log') {
      // 日志样式不露书名和章节，只有前缀和计数
      this.titleNode.textContent = settings.disguiseLabel || 'trace.log'
      this.sepNode.textContent = '·'
      this.chapterNode.textContent = `#${counter}`
      this.countNode.textContent = ''
    } else {
      this.titleNode.textContent = settings.disguise === 'bare' ? '' : passage.title || this.t('passage.untitled')
      this.sepNode.textContent = settings.disguise !== 'bare' && passage.chapter ? '·' : ''
      this.chapterNode.textContent = settings.disguise === 'bare' ? '' : passage.chapter || ''
      this.countNode.textContent = counter
    }
    this.progressFill.style.width = `${Math.max(0.6, passage.percent || 0)}%`
  }

  showMessage(message) {
    this.titleNode.textContent = ''
    this.sepNode.textContent = ''
    this.chapterNode.textContent = ''
    this.countNode.textContent = ''
    this.progressFill.style.width = '0%'
    this.textNode.style.transform = ''
    this.body.replaceChildren()
    this.textNode.dataset.empty = 'true'
    this.textNode.textContent = message
    this.body.append(this.textNode)
    this.syncButtons()
  }

  syncButtons() {
    const passage = this.passage
    const pending = this.busy || store.state.reading
    const ready = Boolean(passage && this.pages.length)
    const start = ready && this.page === 0 && passage.index === 0
    const end = ready && this.page === this.pages.length - 1 && passage.index >= passage.total - 1
    const blocked = pending || !ready
    // 禁用按钮前先接住焦点，否则键盘翻到边界后无法反向翻回。
    if ((document.activeElement === this.prevBtn && (blocked || start)) ||
        (document.activeElement === this.nextBtn && (blocked || end))) {
      this.root.focus({ preventScroll: true })
    }
    this.root.setAttribute('aria-busy', String(pending))
    this.prevBtn.disabled = blocked || start
    this.nextBtn.disabled = blocked || end
    const multi = this.pages.length > 1
    const status = end ? this.t('passage.finished') : multi ? `${this.page + 1}/${this.pages.length}` : ''
    if (this.pageNode.textContent !== status) this.pageNode.textContent = status
    this.pageNode.title = multi && !end ? this.t('passage.pages') : ''
    this.prevBtn.dataset.key = this.page > 0 ? 'page.prev' : 'passage.prev'
    this.nextBtn.dataset.key = this.page + 1 < this.pages.length ? 'page.next' : 'passage.next'
    this.syncLabels()
  }

  flash(text) {
    this.toast.textContent = text
    this.toast.dataset.show = 'true'
    clearTimeout(this.toastTimer)
    this.toastTimer = setTimeout(() => {
      this.toast.dataset.show = 'false'
    }, 2400)
  }

  /** 设置、语言或别处翻页后同步，已挂着的这块立刻跟着变。 */
  onStore() {
    this.syncSettings()
    const { passage, currentBookId, reading, readError } = store.state
    if (!passage) {
      // 切换、删除或改段长时，不让上一段正文和翻页按钮留在原地。
      if (this.passage) {
        this.passage = null
        this.pages = []
        this.page = 0
        this.renderSkeleton()
      }
      if (!currentBookId || readError) this.showMessage(currentBookId ? readError : this.t('passage.empty'))
      else if (!reading) this.load()
      else this.syncButtons()
    } else if (passage !== this.passage) this.applyPassage(passage)
    else this.syncButtons()
  }

  syncSettings() {
    const prev = this.settings
    if (prev === store.state.settings) return
    this.settings = store.state.settings
    this.applyLook()
    if (this.passage) {
      if (prev?.textIndent !== this.settings.textIndent) this.renderBody()
      this.renderHeader()
      this.paginate()
    }
    if (!store.state.settings.enabled) this.setHidden(true)
  }

  /** 老板键用：只是不显示，不销毁，回来还能接着读。 */
  setHidden(hidden) {
    this.hidden = hidden
    this.root.dataset.hidden = hidden ? 'true' : 'false'
  }

  close() {
    this.destroy()
    this.onClose?.()
  }

  destroy() {
    this.destroyed = true
    this.unsubscribe?.()
    this.resize?.disconnect()
    if (this.resizeFrame) {
      cancelAnimationFrame(this.resizeFrame)
      this.resizeFrame = 0
    }
    document.fonts.removeEventListener('loadingdone', this.onFonts)
    clearTimeout(this.toastTimer)
    this.root.remove()
  }
}
