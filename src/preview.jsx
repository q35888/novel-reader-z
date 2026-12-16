/**
 * 仅开发用：把插件自己的 UI 单独渲染到一个静态页里，
 * 不依赖宿主、不用配对，方便对着设计稿逐像素看排版。
 */
import React from 'react'
import { createRoot } from 'react-dom/client'
import { ConsoleView } from './client/console/ConsoleView.jsx'
import { createT } from './client/core/i18n.js'
import { ReadingBlock } from './client/stealth/ReadingBlock.js'
import { store } from './client/core/store.js'
import { DEFAULT_SETTINGS, normalizeSettings } from './shared/defaults.js'

const t = createT('zh')
const book = {
  id: 'book',
  name: '末世：我靠吃肉登顶第一序列.txt',
  title: '末世：我靠吃肉登顶第一序列',
  ext: 'txt',
  bytes: 6850950,
  counts: { short: 9693, medium: 5558, long: 3685 },
  progress: { index: 128, total: 5558 },
}
const state = {
  ready: true,
  loading: false,
  error: '',
  dir: '/Users/you/.dsh/novel-reader/books',
  books: [book, { ...book, id: 'b2', title: '夜航船', name: '夜航船.txt', counts: { short: 320, medium: 180, long: 120 } }],
  currentBookId: 'book',
  settings: normalizeSettings({
    ...DEFAULT_SETTINGS,
    density: 'medium',
    fontFamily: 'kai',
    enabled: true,
    showDockPill: false,
  }),
  progress: { book: { index: 128, total: 5558 } },
}

window.fetch = async (input) => {
  const url = String(input)
  const payload = url.includes('/passage')
    ? {
        index: 128,
        total: 5558,
        chapter: '第十二章 锅底',
        chapters: [{ title: '第一章 夜班' }, { title: '第十二章 锅底' }],
        percent: 2,
        text: '锅里的水开了，冒着白气。他把一勺盐撒进去，看着肉片在汤里翻了个身，颜色从灰白变成浅褐。\n\n外面有人在敲门，很轻，像是怕吵到谁。他没有回头，只是把火调小了一点。',
      }
    : state
  return new Response(JSON.stringify(payload), { status: 200, headers: { 'content-type': 'application/json' } })
}

store.emit(state)

const host = document.getElementById('console')
createRoot(host).render(<ConsoleView t={t} />)

// 伪装行：模拟一次被展开的工具调用，正文块挂在它后面
const row = document.getElementById('row')
const block = new ReadingBlock({ area: row, kind: 'tool', t, advanceOnOpen: false })
block.mount()
block.load()
