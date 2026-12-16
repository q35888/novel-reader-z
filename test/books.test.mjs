import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { Library, decodeId, decodeText, encodeId, LibraryError } from '../host/books.js'

function tempLibrary() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'novel-reader-'))
  return new Library({ booksDir: path.join(dir, 'books') })
}

const SAMPLE = '第一章 起\n\n他走在雨里。灯一盏一盏亮起来。\n\n第二章 落\n\n天亮之前，雨停了。'

test('id 编解码往返，且拒绝路径穿越', () => {
  const id = encodeId('测试书.txt')
  assert.equal(decodeId(id), '测试书.txt')
  assert.throws(() => decodeId(encodeId('../../etc/passwd')), LibraryError)
  assert.throws(() => decodeId(encodeId('书.pdf')), LibraryError)
})

test('编码识别：UTF-8 与 GB18030', () => {
  assert.match(decodeText(Buffer.from('你好', 'utf8')), /你好/)
  // GBK 的「测试」= B2 E2 CA D4
  assert.equal(decodeText(Buffer.from([0xb2, 0xe2, 0xca, 0xd4])), '测试')
})

test('导入 → 分段 → 推进 → 删除', () => {
  const library = tempLibrary()
  const { book, id } = library.importBook({ name: '测试书.txt', encoding: 'utf8', data: SAMPLE })
  assert.equal(book.title, '测试书')
  assert.ok(book.counts.short > 1)

  const first = library.passage(id, 'short', 0)
  assert.equal(first.index, 0)
  assert.equal(first.chapter, '第一章 起')
  assert.equal(first.chapters.length, 2)

  const step = library.advance({ bookId: id, delta: 1, density: 'short' })
  assert.equal(step.progress.index, 1)
  assert.equal(step.passage.index, 1)

  library.remove(id)
  assert.equal(library.books().length, 0)
  assert.equal(fs.existsSync(path.join(library.dir, '测试书.txt')), false)
})

test('导入重名文件不覆盖已有藏书', () => {
  const library = tempLibrary()
  library.importBook({ name: '书.txt', encoding: 'utf8', data: SAMPLE })
  library.importBook({ name: '书.txt', encoding: 'utf8', data: SAMPLE })
  const names = library.books().map((book) => book.name)
  assert.equal(names.length, 2)
  assert.ok(names.includes('书 (2).txt'))
})

test('换密度后进度按百分比延续而不是回到开头', () => {
  const library = tempLibrary()
  const { id } = library.importBook({ name: '书.txt', encoding: 'utf8', data: SAMPLE })
  const total = library.passage(id, 'long', 0).total
  library.advance({ bookId: id, index: total - 1, density: 'long' })
  const remapped = library.passage(id, 'short')
  assert.ok(remapped.percent >= 90, `percent=${remapped.percent}`)
})

test('备份导出与合并恢复', () => {
  const source = tempLibrary()
  const { id } = source.importBook({ name: '书.txt', encoding: 'utf8', data: SAMPLE })
  source.advance({ bookId: id, delta: 1, density: 'short' })
  const backup = source.backup({ withText: true })

  const target = tempLibrary()
  const result = target.restore(backup)
  assert.equal(result.added, 1)
  assert.equal(target.books().length, 1)
  assert.equal(target.state.progress[id].index, 1)
})

test('设置落盘并做类型收敛', () => {
  const library = tempLibrary()
  library.state = { ...library.state, settings: { ...library.state.settings, fontSize: 999, trigger: 'nope' } }
  library.save()
  const reread = new Library({ booksDir: library.dir })
  assert.equal(reread.state.settings.fontSize, 20)
  assert.equal(reread.state.settings.trigger, 'alt')
})
