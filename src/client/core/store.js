/**
 * 客户端共享状态：一份快照对象 + 订阅者。
 * 设置改动先本地乐观更新，再防抖回写宿主，界面不必等网络。
 */
import { DEFAULT_SETTINGS, normalizeSettings } from '../../shared/defaults.js'
import { api } from './api.js'

const EMPTY = {
  ready: false,
  loading: false,
  error: '',
  dir: '',
  books: [],
  currentBookId: '',
  settings: normalizeSettings(DEFAULT_SETTINGS),
  progress: {},
  invalid: [],
  reading: false,
  passage: null,
  readError: '',
  hidden: false,
}

class Store {
  constructor() {
    this.state = EMPTY
    this.listeners = new Set()
    this.timer = 0
    this.revision = 0
    this.writes = Promise.resolve()
    this.outlines = new Map()
  }

  subscribe = (listener) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  getSnapshot = () => this.state

  emit(next) {
    this.state = next
    for (const listener of this.listeners) listener()
  }

  patch(partial) {
    this.emit({ ...this.state, ...partial })
  }

  // 选书、翻页与刷新按用户操作顺序提交；读段无需排队，过期结果直接丢弃。
  enqueue(action) {
    const result = this.writes.then(action)
    this.writes = result.catch(() => {})
    return result
  }

  resetReader(change) {
    const wasReading = this.state.reading || this.state.passage || this.state.readError
    this.revision++
    this.pending = null
    this.patch({ ...change, passage: null, reading: false, readError: '' })
    if (wasReading && this.state.currentBookId) this.read()
  }

  load() {
    if (this.loading) return this.loading
    this.patch({ loading: true, error: '' })
    this.loading = this.enqueue(async () => {
      try {
        const settings = this.state.settings
        const data = await api.state()
        this.outlines.clear()
        const keepLocal = this.dirty || this.state.settings !== settings
        this.resetReader({ ...data, settings: keepLocal ? this.state.settings : normalizeSettings(data.settings),
          ready: true, loading: false, error: '' })
      } catch (error) {
        this.patch({ loading: false, error: error.message })
      } finally {
        this.loading = null
      }
      return this.state
    })
    return this.loading
  }

  /** 设置：立刻生效，300ms 后落盘一次。 */
  updateSettings(patch) {
    const settings = normalizeSettings({ ...this.state.settings, ...patch })
    this.dirty = true
    if (settings.density !== this.state.settings.density) this.resetReader({ settings })
    else this.patch({ settings })
    clearTimeout(this.timer)
    this.timer = setTimeout(() => this.flushSettings(), 300)
    return settings
  }

  flushSettings() {
    clearTimeout(this.timer)
    if (!this.dirty) return this.writes
    const settings = this.state.settings
    return this.enqueue(async () => {
      try {
        await api.settings(settings)
        if (this.state.settings === settings) this.dirty = false
      } catch (error) {
        this.patch({ error: error.message })
      }
    })
  }

  select(bookId) {
    return this.enqueue(async () => {
      const { currentBookId, books } = await api.select(bookId)
      this.resetReader({ currentBookId, books, error: '' })
    })
  }

  remove(id) {
    return this.enqueue(async () => {
      const { currentBookId, books } = await api.remove(id)
      const progress = { ...this.state.progress }
      delete progress[id]
      this.outlines.clear()
      this.resetReader({ books, currentBookId, progress })
    })
  }

  async importFile(file) {
    const buffer = await file.arrayBuffer()
    const bytes = new Uint8Array(buffer)
    let binary = ''
    const chunk = 0x8000
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
    }
    return this.enqueue(async () => {
      const data = await api.importBook({ name: file.name, encoding: 'base64', data: btoa(binary) })
      this.patch({ books: data.books, currentBookId: data.currentBookId || data.book.id })
      return data.book
    })
  }

  async refresh() {
    return this.load()
  }

  read() {
    const { currentBookId: bookId, settings: { density }, passage } = this.state
    if (!bookId) return Promise.resolve(null)
    if (this.pending) return this.pending
    if (passage && !this.state.readError) return Promise.resolve(passage)
    const revision = ++this.revision
    this.pending = api.passage({ bookId, density }).then(result => {
      if (revision !== this.revision) return null
      this.patch({ passage: result, reading: false })
      return result
    }).catch(error => {
      if (revision === this.revision) this.patch({ readError: error.message, reading: false })
      return null
    }).finally(() => {
      if (revision === this.revision) this.pending = null
    })
    this.patch({ reading: true, readError: '' })
    return this.pending
  }

  outline() {
    const { currentBookId: id, settings: { density } } = this.state
    const key = `${id}|${density}`
    if (!this.outlines.has(key)) {
      const request = api.outline(id, density).catch(error => {
        this.outlines.delete(key)
        throw error
      })
      if (this.outlines.size >= 3) this.outlines.delete(this.outlines.keys().next().value)
      this.outlines.set(key, request)
    }
    return this.outlines.get(key)
  }

  step(delta) {
    const p = this.state.passage
    if (!p || p.index + delta < 0 || p.index + delta >= p.total) return Promise.resolve(null)
    return this.jump(p.index + delta)
  }

  jump(index) {
    const { currentBookId: bookId, settings: { density }, reading } = this.state
    if (!bookId || reading || !Number.isInteger(index)) return Promise.resolve(null)
    const revision = ++this.revision
    this.patch({ reading: true, readError: '' })
    return this.enqueue(async () => {
      if (revision !== this.revision) return null
      try {
        const { passage, progress } = await api.advance({ bookId, density, index })
        const next = { ...this.state.progress, [bookId]: progress }
        if (revision !== this.revision) {
          if (bookId === this.state.currentBookId) this.resetReader({ progress: next })
          return null
        }
        this.patch({ passage, progress: next, reading: false })
        return passage
      } catch (error) {
        if (revision === this.revision) this.patch({ readError: error.message, reading: false })
        return null
      }
    })
  }
}

export const store = new Store()
