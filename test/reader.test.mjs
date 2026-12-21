import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Library } from '../host/books.js'
import { segmentBook, splitChapters } from '../host/segmenter.js'
import { DEFAULT_SETTINGS } from '../src/shared/defaults.js'
import { store } from '../src/client/core/store.js'
import { api } from '../src/client/core/api.js'
import { createT } from '../src/client/core/i18n.js'
import { normalizeSettings, FONT_FAMILIES, TEXT_INDENTS, INK_TONES } from '../src/shared/defaults.js'
import * as fonts from '../src/shared/fonts.js'
import { formatPassageText, STYLE_PRESETS, matchesPreset } from '../src/shared/typography.js'

function library(t) {
  const home = fs.realpathSync(os.tmpdir())
  const tmp = fs.mkdtempSync(path.join(home, 'nr-test-'))
  t.after(() => {
    assert.equal(fs.realpathSync(tmp), tmp)
    assert.equal(path.dirname(tmp), home)
    assert.ok(path.basename(tmp).startsWith('nr-test-'))
    fs.rmSync(tmp, { recursive: true })
  })
  return new Library({ booksDir: path.join(tmp, 'books') })
}
const data = Array.from({length: 120}, (_, i) => `第${i+1}章 晚\n` + Array.from({length: i < 65 ? 3 : 70}, (_, j) => `【${i}-${j}】屋檐落雨。`).join('\n')).join('\n')
const book = { name: '雨.txt', data }

test('换段长与重启仍指向原句，卡片百分比一致', t => {
  const lib = library(t)
  const {id} = lib.importBook(book)
  const {passage, progress} = lib.advance({bookId:id, density:'medium', index:121})
  const saved = new Library({ booksDir:lib.dir })
  for (const density of ['short','long','medium']) {
    const p = saved.passage(id,density)
    assert.equal(p.chapter, passage.chapter)
    assert.ok(p.text.includes(passage.text.slice(0,8)))
    assert.equal(p.percent, progress.percent)
    assert.equal(saved.snapshot().progress[id].positions[density],p.index)
    assert.ok(p.percent >= 0 && p.percent <= 100)
  }
})
test('保留单换行、空行和省略号', () => {
  const text = '……下雨了。\n她说：“早。”\n\n他点了点头。'
  assert.equal(segmentBook(splitChapters(text),'short').passages[0].text,text)
})
test('进度备份恢复后重启仍在；没有原书不能报成功', t => {
  const a=library(t), b=library(t)
  const {id}=a.importBook(book)
  a.advance({bookId:id,index:103,density:'medium'})
  const backup=structuredClone(a.backup())
  assert.equal(b.restore(backup).merged,0)
  b.importBook(book)
  assert.equal(b.restore(backup).merged,1)
  assert.equal(new Library({booksDir:b.dir}).passage(id,'medium').index,103)
})
test('仅恢复进度也必须落盘', t => {
  const a=library(t), b=library(t)
  const {id}=a.importBook(book)
  b.importBook(book)
  a.advance({bookId:id,index:20,density:'long'})
  b.restore(a.backup())
  assert.equal(new Library({booksDir:b.dir}).passage(id,'long').index,20)
})
test('损坏 EPUB 导入不留残件，既有坏书不影响正常书', t => {
  const lib=library(t)
  const {id}=lib.importBook(book)
  assert.throws(()=>lib.importBook({name:'坏.epub',data:'broken'}))
  assert.deepEqual(fs.readdirSync(lib.dir),[book.name])
  fs.writeFileSync(path.join(lib.dir,'坏.epub'),'broken')
  const snapshot=lib.snapshot()
  assert.equal(snapshot.books.length,1)
  assert.equal(snapshot.currentBookId,id)
  assert.equal(snapshot.invalid.length,1)
})
test('翻段不重复发目录，按需读目录', t => {
  const lib=library(t), {id}=lib.importBook(book)
  const {passage}=lib.advance({bookId:id,delta:1,density:'long'})
  assert.equal(passage.chapters,undefined)
  assert.equal(lib.outline(id,'long').length,120)
})
test('日志默认不露书名，重新展开不跳段',()=>{
  assert.equal(DEFAULT_SETTINGS.continueOnReopen,false)
  assert.equal(DEFAULT_SETTINGS.disguise,'log')
})
test('进度条与对话标题互不覆盖，浮层接收鼠标',()=>{
  const css=name=>fs.readFileSync(new URL(`../src/client/styles/${name}.css`,import.meta.url),'utf8')
  assert.doesNotMatch(css('console'),/^\.nr-bar\s*\{/m)
  assert.match(css('shell'),/\.nr-panel\s*\{[^}]*pointer-events:\s*auto/)
})
test('切换书籍后，迟到的旧段落不会覆盖新书', async t=>{
  let finish
  t.mock.method(api,'passage',({bookId})=>bookId==='A'?new Promise(r=>{finish=r}):Promise.resolve({bookId,index:0,total:1,text:'B'}))
  t.mock.method(api,'select',async bookId=>({currentBookId:bookId,books:[{id:'A'},{id:'B'}]}))
  store.patch({currentBookId:'A',ready:true})
  const pending=store.read()
  await store.select('B')
  await store.read()
  finish({bookId:'A',text:'A'})
  await pending
  assert.equal(store.state.passage.bookId,'B')
})

test('同一段只请求一次，末段键盘翻页不回写', async t => {
  store.patch({currentBookId:'C',ready:true,passage:null})
  const get=t.mock.method(api,'passage',async ({bookId,density})=>({bookId,density,index:0,total:1,text:'C'}))
  const advance=t.mock.method(api,'advance', async ()=>{throw Error('不应翻页')})
  await Promise.all([store.read(),store.read()])
  await store.step(1)
  assert.equal(get.mock.callCount(),1)
  assert.equal(advance.mock.callCount(),0)
})
test('中文和英文区域代码也能识别',()=>{
  assert.equal(createT('en-GB')('tab.library'),'Library')
  assert.equal(createT('zh-CN')('tab.style'),'排版')
})
test('全部字体档位（含跟随 DSH 与多风格阅读体）及自定义字体在重启后仍可用', t => {
  const lib = library(t)
  assert.equal(DEFAULT_SETTINGS.fontFamily, 'host')
  assert.match(fonts.FONT_STACKS.host, /--dsw-font-family/)
  assert.match(fonts.FONT_STACKS['host-code'], /--ds-font-family-code/)
  for (const fontFamily of FONT_FAMILIES) {
    lib.state.settings = normalizeSettings({ fontFamily, customFont: '  思源宋体 CN  ' })
    lib.save()
    const { settings } = new Library({ booksDir: lib.dir }).state
    assert.equal(settings.fontFamily, fontFamily)
    assert.equal(settings.customFont, '思源宋体 CN')
    assert.match(fonts.fontStack(settings), fontFamily === 'custom' ? /^"思源宋体 CN",/ : /serif|monospace/)
  }
  assert.equal(fonts.fontStack({ fontFamily: 'custom', customFont: '' }), fonts.FONT_STACKS.host)
  assert.equal(normalizeSettings({ customFont: 'x'.repeat(200) }).customFont.length, 80)
})
test('正文缩进归一化修复首段顶格错位，且不误缩进段内续行', () => {
  // 模拟宿主 trim 后首段丢缩进、后续段带全角缩进的真实网文
  const trimmed = '他看过秦岚的档案。\n　　甚至很多时候劣势很大。\n　　所以必须依靠武道造诣。'
  assert.equal(
    formatPassageText(trimmed, { textIndent: 'indent', startsParagraph: true }),
    '\u3000\u3000他看过秦岚的档案。\n\u3000\u3000甚至很多时候劣势很大。\n\u3000\u3000所以必须依靠武道造诣。',
  )
  // 旧宿主未传 startsParagraph 时也默认补齐首行缩进
  assert.ok(formatPassageText(trimmed, { textIndent: 'indent' }).startsWith('\u3000\u3000他看过'))
  // 段内续行不误加首行缩进，仅后续自然段缩进
  assert.equal(
    formatPassageText(trimmed, { textIndent: 'indent', startsParagraph: false }),
    '他看过秦岚的档案。\n\u3000\u3000甚至很多时候劣势很大。\n\u3000\u3000所以必须依靠武道造诣。',
  )
  // 顶格模式全部去除杂乱前导空白
  assert.equal(
    formatPassageText(trimmed, { textIndent: 'flush', startsParagraph: true }),
    '他看过秦岚的档案。\n甚至很多时候劣势很大。\n所以必须依靠武道造诣。',
  )
  // 英文段落使用 2em 空白缩进，多余空行收敛为双换行
  assert.equal(
    formatPassageText('First line.\n\n\nSecond line.', { textIndent: 'indent', startsParagraph: true }),
    '\u2003\u2003First line.\n\n\u2003\u2003Second line.',
  )
})
test('segmentBook 准确标记自然段首与段内续行，新排版设置项正常收敛与持久化', t => {
  const sentence = '这是一段很长的连续句子，中间没有任何换行符。'
  const longPara = `　　${sentence.repeat(20)}\n　　${sentence}`
  const segmented = segmentBook(splitChapters(longPara), 'short')
  assert.equal(segmented.passages.length, 3)
  assert.equal(segmented.passages[0].startsParagraph, true)
  assert.equal(segmented.passages[1].startsParagraph, false)
  assert.equal(segmented.passages[2].startsParagraph, true)

  const lib = library(t)
  for (const textIndent of TEXT_INDENTS) {
    for (const inkTone of INK_TONES) {
      lib.state.settings = normalizeSettings({ textIndent, inkTone, letterSpacing: 0.03 })
      lib.save()
      const reread = new Library({ booksDir: lib.dir }).state.settings
      assert.equal(reread.textIndent, textIndent)
      assert.equal(reread.inkTone, inkTone)
      assert.equal(reread.letterSpacing, 0.03)
    }
  }
  assert.equal(normalizeSettings({ letterSpacing: 99, textIndent: 'bad', inkTone: 'bad' }).letterSpacing, 0.08)
  assert.equal(normalizeSettings({ letterSpacing: -2 }).letterSpacing, 0)
  for (const preset of STYLE_PRESETS) {
    assert.equal(matchesPreset(normalizeSettings(preset.patch), preset), true)
  }
})
test('日志表头不输出书名与章节，老板键识别物理键',()=>{
  const read=name=>fs.readFileSync(new URL(`../src/client/stealth/${name}.js`,import.meta.url),'utf8')
  assert.doesNotMatch(read('ReadingBlock'),/this\.bar\.title\s*=\s*`\$\{passage.title/)
  const adapter = read('adapter')
  assert.match(adapter,/event\.code === 'KeyH'/)
  assert.match(adapter,/!event\.metaKey/)
  assert.match(adapter,/!event\.ctrlKey/)
  assert.match(adapter,/!event\.shiftKey/)
  assert.match(adapter,/if \(!store\.state\.settings\.bossKey && bossHidden\)/)
  assert.match(adapter,/board\.toggle\(false\)/)
  const pages = read('pages')
  assert.match(pages,/Number\.isFinite\(rawGap\)/)
  assert.match(pages,/isHighSurrogate/)
  const block = read('ReadingBlock')
  assert.match(block,/requestAnimationFrame/)
  assert.match(block,/this\.sepNode\.textContent = ''/)
  const stealthCss = fs.readFileSync(new URL('../src/client/styles/stealth.css', import.meta.url), 'utf8')
  assert.match(stealthCss, /html\.nr-boss-hide \.nr-console/)
  const pill = fs.readFileSync(new URL('../src/client/shell/QuickPill.jsx', import.meta.url), 'utf8')
  assert.doesNotMatch(pill, /dangerouslySetInnerHTML/)
  const board = fs.readFileSync(new URL('../src/client/shell/QuickBoard.jsx', import.meta.url), 'utf8')
  assert.match(board, /geomRef\.current/)
  assert.match(board, /role="dialog"/)
})
