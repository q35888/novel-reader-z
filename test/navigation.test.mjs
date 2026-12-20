import assert from 'node:assert/strict'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { Library } from '../host/books.js'
import { API_PREFIX, createHandler } from '../host/routes.js'
import { api } from '../src/client/core/api.js'
import { chapterAt, chapterNumber, filterChapters, resolveChapter } from '../src/client/core/chapters.js'
import { createT } from '../src/client/core/i18n.js'
import { store } from '../src/client/core/store.js'

const source = file => fs.readFileSync(new URL(`../src/client/${file}`, import.meta.url), 'utf8')

test('头像设置有独立入口、配套图标，保留原有三个入口', () => {
  const entry = source('index.jsx')
  for (const name of ['settings.section', 'settings.section.icon', 'plugins.bundle.config', 'shell.overlay', 'conversation.composer.dock']) {
    assert.ok(entry.includes(`slots.inject('${name}'`), name)
  }
  for (const lang of ['zh-CN', 'en']) {
    const t = createT(lang)
    assert.equal(t('settings.title'), 'Novel Reader')
    assert.match(t('passage.empty'), /→ Novel Reader →/)
  }
  assert.equal(createT('zh-CN')('tab.shelf'), '书架')
})

test('有书时工具栏直接导入，投放提示只在拖动时出现，路径和删除收进管理区', () => {
  const view = source('console/LibraryTab.jsx')
  assert.doesNotMatch(view, /className="nr-drop"/)
  const toolbar = view.slice(view.indexOf('className="nr-shelf-tools"'), view.indexOf('className="nr-books"'))
  assert.match(toolbar, /onClick=\{importer\.browse\}/)
  assert.match(toolbar, /library\.refresh/)
  assert.match(view, /over && <div className="nr-drop-overlay"/)
  assert.match(view, /aria-expanded=\{managing\}/)
  assert.match(view, /managing && <Btn[^>]+library\.delete/)
  assert.match(view, /managing && <[^>]+>[\s\S]*state\.dir[\s\S]*<BackupCard/)
  assert.match(source('styles/console.css'), /\.nr-drop-overlay\s*\{[^}]*pointer-events:\s*none/)
})

test('目录直接消费宿主数组，不再把有章节的书显示为一直加载', () => {
  const views = fs.readdirSync(new URL('../src/client/console/', import.meta.url))
    .filter(name => name.endsWith('.jsx')).map(name => source(`console/${name}`)).join('\n')
  assert.equal(views.includes('data.chapters || []'), false)
  assert.ok(views.includes('store.outline('))
  assert.ok(views.includes('store.goto('))
})

test('章号与章序和段号不同：不把 10 当作 100，不因序章跳偏', () => {
  const items = ['序章', '第九章 归来', '第十章 旧雨', '第100章 重逢', 'Chapter 111 Night'].map((title, i) => ({ title, index: i * 7 }))
  assert.equal(chapterAt(items, 20), 2)
  assert.equal(chapterAt(items, 21), 3)
  assert.equal(chapterAt([], 10), -1)
  for (const q of ['10', '第10章', '第十章', '１０', '旧雨']) {
    assert.deepEqual(filterChapters(items, q), [items[2]], q)
    assert.equal(resolveChapter(items, q), 2, q)
  }
  assert.equal(resolveChapter(items, '1'), -1, '不存在的第一章不能命中第100章或序章')
  assert.equal(chapterNumber('第一〇九章 回程'), 109)
  assert.equal(chapterNumber('第一千零二十三章 天明'), 1023)
  assert.equal(chapterNumber('Chapter 111 Night'), 111)
  assert.equal(resolveChapter(items, 'night'), 4)
})

test('同号章节需明确选择，无章号书按部分定位', () => {
  const parts = [{ title: '第 1 部分', index: 0 }, { title: '第 2 部分', index: 9 }]
  assert.deepEqual(filterChapters(parts, '2'), [parts[1]])
  assert.equal(resolveChapter(parts, '2'), 1)
  const duplicates = [{ title: '第1章 北', index: 0 }, { title: '第一章 南', index: 19 }]
  assert.equal(filterChapters(duplicates, '1').length, 2)
  assert.equal(resolveChapter(duplicates, '1'), -1)
  assert.equal(resolveChapter(duplicates, '第一章 南'), 1)
})

test('目录分组显示书内章号，正文之前的两条目录不造成偏移', async () => {
  const { chapterRange } = await import('../src/client/core/chapters.js')
  const items = ['序言', '前记', ...Array.from({ length: 250 }, (_, i) => `第${i + 1}章`)]
    .map((title, i) => ({ title, index: i * 3 }))
  assert.deepEqual(chapterRange(items, 100, 100), [99, 198])
  assert.deepEqual(chapterRange(items, 200, 100), [199, 250])
  assert.equal(chapterRange(items, 0, 100), null)
  assert.equal(chapterRange([{ title: '第一章' }, { title: '第一章' }], 0, 100), null)
})

test('章号 0 不误选 10，英文标题中的章号不使用前缀匹配', () => {
  const items = [{ title: 'Chapter 10 Midnight', index: 0 }, { title: 'Chapter 100 Wind', index: 3 }]
  assert.equal(filterChapters(items, '0').length, 0)
  assert.equal(resolveChapter(items, 'Chapter 10'), 0)
  assert.equal(resolveChapter(items, '第0章'), -1)
  assert.equal(chapterNumber('第一卷 第十章 雨'), 10)
  assert.equal(chapterNumber('第一卷 第十一章 风'), 11)
  assert.equal(chapterNumber('第一卷 启程'), 1)
})

test('同名书用文件名区分，普通书名保持简短', async () => {
  const { bookChoices } = await import('../src/client/core/library.js')
  const books = [{ id: 'a', title: '晨', name: '晨.epub' }, { id: 'b', title: '晨', name: '晨 (2).epub' },
    { id: 'c', title: '灯', name: '灯.txt' }]
  assert.deepEqual(bookChoices(books), ['晨 · 晨.epub', '晨 · 晨 (2).epub', '灯'])
})

test('深色主题的跳转按钮和开关旋钮都使用成对的文字与背景色', () => {
  const css = source('styles/console.css')
  assert.doesNotMatch(css, /(?:color|background):\s*#fff\b/)
  assert.match(css, /\.nr-btn\[data-tone='primary'\]\s*\{[^}]*color:\s*var\(--nr-bg\)/)
  assert.match(css, /\.nr-switch\[data-on='true'\]::after\s*\{[^}]*background:\s*var\(--nr-bg\)/)
})

test('书架按状态和书名选书，改段长使用对应段号和宿主百分比', async () => {
  const { bookProgress, shelfBooks } = await import('../src/client/core/library.js')
  const books = ['雨', '晨', '夜'].map((title, i) => ({ id: String(i), title, name: `${title}.txt`, counts: { medium: 91, long: 60 } }))
  const progress = {
    0: { index: 33, total: 91, positions: { medium: 33, long: 19 }, percent: 28.1, updatedAt: 1 },
    2: { index: 90, total: 91, percent: 100, updatedAt: 2 },
  }
  assert.deepEqual(bookProgress(books[0], progress[0], 'long'), { index: 19, total: 60, percent: 28.1 })
  assert.deepEqual(shelfBooks(books, progress, 'reading', ''), [books[0]])
  assert.deepEqual(shelfBooks(books, progress, 'unread', ''), [books[1]])
  assert.deepEqual(shelfBooks(books, progress, 'finished', ''), [books[2]])
  assert.deepEqual(shelfBooks(books, progress, 'all', ' 雨.TXT '), [books[0]])
  assert.deepEqual(shelfBooks(books, progress, 'finished', '晨'), [])
})

// 只将相对 URL 指到本测试的回环服务；书籍、HTTP 路由、客户端与进度存盘均走实际代码。
test('书架 → 千章目录 → 跳章 → 换书 → 改段长 → 重新打开，两本书各自续读', async t => {
  const tmp = fs.realpathSync(os.tmpdir())
  const dir = fs.mkdtempSync(path.join(tmp, 'nr-nav-'))
  const config = { booksDir: path.join(dir, 'books') }
  const lib = new Library(config)
  const server = http.createServer(createHandler(lib))
  t.after(async () => {
    await new Promise(resolve => server.close(resolve))
    assert.equal(fs.realpathSync(dir), dir)
    assert.equal(path.dirname(dir), tmp)
    assert.ok(path.basename(dir).startsWith('nr-nav-'))
    fs.rmSync(dir, { recursive: true })
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const fetchReal = globalThis.fetch
  t.mock.method(globalThis, 'fetch', (url, options) => {
    assert.ok(url.startsWith(`${API_PREFIX}/`))
    return fetchReal(`http://127.0.0.1:${server.address().port}${url}`, options)
  })
  const novel = Array.from({ length: 1023 }, (_, i) => `第${i + 1}章 雨夜\n${'远处有灯光。'.repeat(92)}`).join('\n')
  await store.load()
  assert.deepEqual(await store.outline(), [])
  const a = await store.importFile(new File([novel], '长夜.txt'))
  const b = await store.importFile(new File(['第一章 水\n细雨。\n第二章 火\n篝火。'], '短篇.md'))
  await store.select(a.id)
  const chapters = await store.outline()
  assert.equal(chapters.length, 1023)
  assert.equal((await store.outline()), chapters)
  const start = chapters[resolveChapter(chapters, '109')].index
  assert.ok(start > 109)
  assert.equal((await store.goto(a.id, start)).chapter, '第109章 雨夜')
  assert.equal((await store.goto(b.id, 1)).chapter, '第二章 火')
  await store.select(a.id)
  assert.equal((await store.read()).index, start)
  store.updateSettings({ density: 'long' })
  await store.flushSettings()
  const outline = await store.outline()
  const p = await store.read()
  assert.equal(chapterAt(outline, p.index), 108)
  assert.notEqual(outline[108].index, start)
  const reopen = new Library(config)
  assert.equal(reopen.currentId(), a.id)
  assert.equal(reopen.passage(a.id, 'long').chapter, '第109章 雨夜')
  assert.equal(reopen.passage(b.id, 'medium').chapter, '第二章 火')
  await store.remove(a.id)
  assert.equal(store.state.currentBookId, b.id)
  assert.equal((await store.read()).chapter, '第二章 火')
  const exported = await api.backup(false)
  assert.equal(exported.books[0].data, undefined)
  await store.goto(b.id, 0)
  assert.equal((await store.read()).chapter, '第一章 水')
  exported.progress[b.id].updatedAt = Date.now() + 1000
  const result = await store.restore(exported)
  assert.equal(result.merged, 1)
  assert.equal((await store.read()).chapter, '第二章 火')
  assert.equal(store.state.progress[b.id].index, 1)
  assert.equal(new Library(config).passage(b.id, 'long').index, 1)
  await store.remove(b.id)
  assert.equal(store.state.currentBookId, '')
  assert.equal(store.state.passage, null)
})

test('快速切章时，进行中的上一笔写入不能取消最后一次操作', async t => {
  const issued = Promise.withResolvers()
  const first = Promise.withResolvers()
  const result = index => ({ passage: { bookId: 'A', index }, progress: { index } })
  t.mock.method(api, 'advance', async ({ index }) => {
    if (index === 3) { issued.resolve(); await first.promise }
    return result(index)
  })
  t.mock.method(api, 'passage', async () => result(3).passage)
  store.patch({ currentBookId: 'A', reading: false, passage: result(0).passage })
  const earlier = store.goto('A', 3)
  await issued.promise
  const later = store.goto('A', 23)
  first.resolve()
  await Promise.all([earlier, later])
  assert.equal(store.state.passage?.index, 23)
  assert.equal(store.state.reading, false)
})

test('目录按当前章分段，搜索回到第一组，最后一组不越界', async () => {
  const { chapterPage } = await import('../src/client/core/chapters.js')
  const items = Array.from({ length: 1023 }, (_, i) => ({ index: i * 8, title: `第${i + 1}章` }))
  const page = chapterPage(items, 999)
  assert.ok(page.rows.includes(items[999]))
  assert.ok(page.rows.length <= 100)
  assert.equal(chapterPage(items, 12, 10000).rows.at(-1), items.at(-1))
  assert.equal(chapterPage(items, 999, 0).rows[0], items[0])
  assert.equal(chapterPage([], -1).rows.length, 0)
})

test('目录故障可重试，旧请求后返回不清空新缓存，换书不串目录', async t => {
  store.patch({ currentBookId: 'old' })
  const slow = Promise.withResolvers()
  let calls = 0
  t.mock.method(api, 'outline', async id => {
    calls++
    if (calls === 1) return slow.promise
    if (calls === 2) return null
    return [{ title: id, index: 0 }]
  })
  const stale = store.outline()
  await assert.rejects(store.outline(true))
  const fresh = await store.outline()
  slow.reject(new Error('old'))
  await assert.rejects(stale)
  assert.equal(await store.outline(), fresh)
  store.patch({ currentBookId: 'new' })
  assert.equal((await store.outline())[0].title, 'new')
  assert.equal(calls, 4)
})

test('偏好保存失败可重试，后发修改不会被前一次回执标成已保存', async t => {
  const saving = Promise.withResolvers()
  const started = Promise.withResolvers()
  let calls = 0
  t.mock.method(api, 'settings', async () => {
    if (++calls === 1) { started.resolve(); return saving.promise }
    if (calls === 2) throw new Error('offline')
  })
  store.updateSettings({ fontSize: 14 })
  const first = store.flushSettings()
  await started.promise
  store.updateSettings({ fontSize: 15 })
  saving.resolve()
  await first
  assert.equal(store.state.saveStatus, 'saving')
  await store.flushSettings()
  assert.equal(store.state.saveError, 'offline')
  await store.flushSettings()
  assert.equal(store.state.saveError, '')
  assert.equal(store.state.saveStatus, 'saved')
  assert.equal(store.state.settings.fontSize, 15)
})

test('跳章落盘期间改变段长，早于落盘的旧读段不能盖掉正确章节', async t => {
  const started = Promise.withResolvers()
  const advance = Promise.withResolvers()
  const stale = Promise.withResolvers()
  let saved = false
  store.patch({ currentBookId: 'density', passage: { index: 1 }, reading: false,
    settings: { ...store.state.settings, density: 'medium' } })
  t.mock.method(api, 'settings', async () => {})
  t.mock.method(api, 'advance', async () => {
    started.resolve()
    await advance.promise
    saved = true
    return { passage: { index: 50 }, progress: { positions: { short: 101, medium: 50 } } }
  })
  t.mock.method(api, 'passage', async ({ density }) => saved ? { index: 101, density } : stale.promise)
  const pending = store.goto('density', 50)
  await started.promise
  store.updateSettings({ density: 'short' })
  advance.resolve()
  await pending
  stale.resolve({ index: 2, density: 'short' })
  await store.flushSettings()
  const actual = await store.read()
  assert.equal(actual.index, store.state.progress.density.positions.short)
  assert.equal(actual.density, 'short')
})

test('换书不显示上一本的失败提示，清空书架后不保留正文或翻页操作', () => {
  const block = source('stealth/ReadingBlock.js')
  assert.doesNotMatch(block, /if \(!passage\) this\.showMessage\(store\.state\.readError/)
  const update = block.slice(block.indexOf('  onStore() {'), block.indexOf('  syncSettings() {'))
  assert.match(update, /this\.passage = null/)
  assert.match(update, /passage\.empty/)
  assert.match(source('stealth/adapter.js'), /\.nr-console/)
})

test('恢复预览不写书库：缺书跳过、只合并较新进度，与实际恢复核对', async t => {
  const { previewRestore } = await import('../src/client/core/backup.js')
  const tmp = fs.realpathSync(os.tmpdir())
  const dir = fs.mkdtempSync(path.join(tmp, 'nr-restore-'))
  t.after(() => {
    assert.equal(fs.realpathSync(dir), dir)
    assert.equal(path.dirname(dir), tmp)
    assert.ok(path.basename(dir).startsWith('nr-restore-'))
    fs.rmSync(dir, { recursive: true })
  })
  const from = new Library({ booksDir: path.join(dir, 'from', 'books') })
  const to = new Library({ booksDir: path.join(dir, 'to', 'books') })
  const sourceBooks = ['缺原书.txt', '读到一半.md', '本机较新.txt', '没开始.txt']
    .map(name => ({ name, data: '第一章 雨\n细雨。\n第二章 水\n长河。' }))
  const ids = sourceBooks.map(book => from.importBook(book).id)
  for (const book of sourceBooks.slice(1)) to.importBook(book)
  for (const id of ids.slice(0, 3)) from.advance({ bookId: id, density: 'medium', index: 1 })
  for (const id of ids.slice(1, 3)) to.advance({ bookId: id, density: 'medium', index: 0 })
  const progressOnly = structuredClone(from.backup())
  progressOnly.progress[ids[1]].updatedAt = Date.now() + 10000
  progressOnly.progress[ids[2]].updatedAt = 1
  const state = structuredClone(to.snapshot())
  const check = previewRestore(progressOnly, state)
  assert.deepEqual(check, { added: 0, merged: 1, skipped: 1, kept: 1 })
  assert.deepEqual(to.snapshot(), state)
  assert.deepEqual(to.restore(progressOnly), { added: 0, merged: 1, skipped: 1 })
  assert.equal(to.passage(ids[1], 'medium').index, 1)
  assert.equal(to.passage(ids[2], 'medium').index, 0)
  const full = structuredClone(from.backup({ withText: true }))
  full.progress = progressOnly.progress
  assert.deepEqual(previewRestore(full, to.snapshot()), { added: 1, merged: 1, skipped: 0, kept: 2 })
  assert.deepEqual(to.restore(full), { added: 1, merged: 1, skipped: 0 })
  assert.throws(() => previewRestore({}, state))
  assert.throws(() => previewRestore({ ...full, books: [{ name: '../逃逸.txt' }] }, state))
  const nullProgress = {
    format: 'novel-reader-backup',
    books: [{ name: sourceBooks[1].name }],
    progress: { [ids[1]]: { index: null, updatedAt: Date.now() + 20000 } },
  }
  assert.equal(previewRestore(nullProgress, state).merged, 0)
})

test('resetReader 不触发重入 emit，订阅者收到一致状态序列', async (t) => {
  const a = []
  const b = []
  t.mock.method(api, 'passage', () => new Promise(() => {}))
  store.patch({ currentBookId: 'A', passage: { bookId: 'A', index: 0, text: 'hi' }, reading: false })
  const unsubA = store.subscribe(() => {
    a.push({ passage: Boolean(store.state.passage), reading: store.state.reading })
    if (!store.state.passage && !store.state.reading && store.state.currentBookId) store.read()
  })
  const unsubB = store.subscribe(() => {
    b.push({ passage: Boolean(store.state.passage), reading: store.state.reading })
  })
  try {
    store.resetReader({ currentBookId: 'B' })
    assert.deepEqual(a, [{ passage: false, reading: true }])
    assert.deepEqual(b, [{ passage: false, reading: true }])
  } finally {
    unsubA()
    unsubB()
  }
})

test('长设置页的保存与重试持续可见，书架按钮和搜索键按实际行为声明', () => {
  assert.match(source('styles/console.css'), /\.nr-feedback\s*\{[^}]*position:\s*sticky/)
  assert.match(source('console/LibraryTab.jsx'), /aria-current=/)
  assert.doesNotMatch(source('shell/QuickBoard.jsx'), /addEventListener\('keydown', onKey, true\)/)
  assert.match(source('console/ui.jsx'), /onCompositionEnd=/)
})

test('选中备份仅预览，只有确认后才能发起恢复；中英文回执包含所有计数', () => {
  const view = source('console/BackupCard.jsx')
  const choose = view.slice(view.indexOf('const inspectFile ='), view.indexOf('const restore ='))
  assert.match(choose, /previewRestore\(data, store.state\)/)
  assert.doesNotMatch(choose, /\.restore\(/)
  assert.match(view, /onClick=\{restore\}>\{t\('backup.confirm'\)/)
  for (const lang of ['zh', 'en']) {
    const text = createT(lang)('backup.counts', { added: 3, merged: 4, skipped: 5 })
    assert.match(text, /3.*4.*5/)
  }
})
