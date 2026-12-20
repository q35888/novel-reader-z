import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { crc32, deflateRawSync } from 'node:zlib'
import { assertName, Library, decodeId, decodeText, encodeId, LibraryError } from '../host/books.js'
import { readState } from '../host/state.js'

function tempLibrary(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'novel-reader-'))
  if (t) t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  return new Library({ booksDir: path.join(dir, 'books') })
}

const SAMPLE = '第一章 起\n\n他走在雨里。灯一盏一盏亮起来。\n\n第二章 落\n\n天亮之前，雨停了。'

test('id 编解码往返，且拒绝路径穿越', () => {
  const id = encodeId('测试书.txt')
  assert.equal(decodeId(id), '测试书.txt')
  // 合法的含省略号或双点纯文件名应放行
  assert.equal(decodeId(encodeId('三体...全集.txt')), '三体...全集.txt')
  assert.equal(assertName('foo..bar.epub'), 'foo..bar.epub')
  assert.throws(() => decodeId(encodeId('../../etc/passwd')), LibraryError)
  assert.throws(() => decodeId(encodeId('../../etc/passwd.txt')), LibraryError)
  assert.throws(() => assertName('a/b.txt'), LibraryError)
  assert.throws(() => assertName('a\\b.txt'), LibraryError)
  assert.throws(() => assertName('.txt'), LibraryError)
  assert.throws(() => decodeId(encodeId('书.pdf')), LibraryError)
})

test('编码识别：UTF-8、少量坏字节 UTF-8、UTF-16 BOM 与 GB18030', () => {
  assert.match(decodeText(Buffer.from('你好', 'utf8')), /你好/)
  // GBK 的「测试」= B2 E2 CA D4
  assert.equal(decodeText(Buffer.from([0xb2, 0xe2, 0xca, 0xd4])), '测试')
  // UTF-16LE 与 UTF-16BE BOM
  assert.equal(decodeText(Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from('第一章 标题', 'utf16le')])), '第一章 标题')
  const utf16be = Buffer.from('第一章 标题', 'utf16le').swap16()
  assert.equal(decodeText(Buffer.concat([Buffer.from([0xfe, 0xff]), utf16be])), '第一章 标题')
  // UTF-8 混入单个非法字节序列时，不应整体误判为 GB18030 乱码
  const utf8WithBad = Buffer.concat([Buffer.from('这是一段很正常的中文小说正文内容。'.repeat(10), 'utf8'), Buffer.from([0x81, 0x40])])
  assert.ok(decodeText(utf8WithBad).startsWith('这是一段很正常的中文小说正文内容。'))
})

test('导入 → 分段 → 推进 → 删除', (t) => {
  const library = tempLibrary(t)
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

test('导入重名文件不覆盖已有藏书', (t) => {
  const library = tempLibrary(t)
  library.importBook({ name: '书.txt', encoding: 'utf8', data: SAMPLE })
  library.importBook({ name: '书.txt', encoding: 'utf8', data: SAMPLE })
  const names = library.books().map((book) => book.name)
  assert.equal(names.length, 2)
  assert.ok(names.includes('书 (2).txt'))
})

test('换密度后进度按百分比延续而不是回到开头', (t) => {
  const library = tempLibrary(t)
  const { id } = library.importBook({ name: '书.txt', encoding: 'utf8', data: SAMPLE })
  const total = library.passage(id, 'long', 0).total
  library.advance({ bookId: id, index: total - 1, density: 'long' })
  const remapped = library.passage(id, 'short')
  assert.ok(remapped.percent >= 90, `percent=${remapped.percent}`)
})

test('备份导出与合并恢复', (t) => {
  const source = tempLibrary(t)
  const { id } = source.importBook({ name: '书.txt', encoding: 'utf8', data: SAMPLE })
  source.advance({ bookId: id, delta: 1, density: 'short' })
  const backup = source.backup({ withText: true })

  const target = tempLibrary(t)
  const result = target.restore(backup)
  assert.equal(result.added, 1)
  assert.equal(target.books().length, 1)
  assert.equal(target.state.progress[id].index, 1)
})

test('设置落盘并做类型收敛', (t) => {
  const library = tempLibrary(t)
  library.state = { ...library.state, settings: { ...library.state.settings, fontSize: 999, trigger: 'nope' } }
  library.save()
  const reread = new Library({ booksDir: library.dir })
  assert.equal(reread.state.settings.fontSize, 20)
  assert.equal(reread.state.settings.trigger, 'alt')
})

test('损坏 state.json 会先备份再回退；ENOENT 不生成备份', (t) => {
  const library = tempLibrary(t)
  const parent = path.dirname(library.file)
  assert.equal(fs.readdirSync(parent).filter((n) => n.includes('.corrupt-')).length, 0)
  for (let i = 0; i < 4; i += 1) {
    fs.writeFileSync(library.file, `{broken-${i}`)
    readState(library.file)
  }
  const backups = fs.readdirSync(parent).filter((n) => n.startsWith('state.json.corrupt-'))
  assert.ok(backups.length >= 1 && backups.length <= 3)
})

test('syncIndex 在文件临时缺席时保留阅读进度，恢复后可续读', (t) => {
  const library = tempLibrary(t)
  const { id } = library.importBook({ name: '临时移走.txt', encoding: 'utf8', data: SAMPLE })
  library.advance({ bookId: id, index: 1, density: 'short' })
  const file = path.join(library.dir, '临时移走.txt')
  const tmp = path.join(path.dirname(library.dir), 'held.txt')
  fs.renameSync(file, tmp)
  library.snapshot()
  assert.equal(library.state.progress[id].index, 1)
  assert.equal(library.state.currentBookId, '')
  fs.renameSync(tmp, file)
  library.snapshot()
  assert.equal(library.passage(id, 'short').index, 1)
})

test('restore 严格拒绝 index 为 null/空串/布尔/负数，并忽略负 offset', (t) => {
  const library = tempLibrary(t)
  const { id } = library.importBook({ name: '书.txt', encoding: 'utf8', data: SAMPLE })
  library.advance({ bookId: id, index: 1, density: 'short' })
  const future = Date.now() + 60000
  for (const badIndex of [null, '', false, -1]) {
    const res = library.restore({
      format: 'novel-reader-backup',
      books: [{ name: '书.txt' }],
      progress: { [id]: { index: badIndex, total: 2, updatedAt: future } },
    })
    assert.equal(res.merged, 0, String(badIndex))
    assert.equal(library.state.progress[id].index, 1)
  }
  const res = library.restore({
    format: 'novel-reader-backup',
    books: [{ name: '书.txt' }],
    progress: { [id]: { index: 0, total: 2, offset: -5, density: 'short', updatedAt: future } },
  })
  assert.equal(res.merged, 1)
  assert.equal(library.state.progress[id].offset, 0)
})

test('remove 拒绝删除指向书库外的符号链接', (t) => {
  const library = tempLibrary(t)
  const outside = path.join(path.dirname(library.dir), 'outside.txt')
  fs.writeFileSync(outside, 'secret')
  const link = path.join(library.dir, 'evil.txt')
  fs.symlinkSync(outside, link)
  assert.throws(() => library.remove(encodeId('evil.txt')), LibraryError)
  assert.equal(fs.existsSync(outside), true)
})

test('chapters 缓存有 LRU 上限且 dispose 清空缓存；EPUB 标题不重复', (t) => {
  const library = tempLibrary(t)
  for (let i = 0; i < 6; i += 1) {
    library.importBook({ name: `book-${i}.txt`, encoding: 'utf8', data: SAMPLE })
  }
  assert.ok(library.chapters.size <= 4)
  library.dispose()
  assert.equal(library.chapters.size, 0)
  assert.equal(library.passages.size, 0)

  const entries = [
    ['META-INF/container.xml', '<container><rootfiles><rootfile full-path="OEBPS/content.opf"/></rootfiles></container>'],
    ['OEBPS/content.opf', '<package><metadata><dc:title>去重书</dc:title></metadata><manifest><item id="c1" href="ch1.xhtml" media-type="application/xhtml+xml"/><item id="c2" href="ch2.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="c1"/><itemref idref="c2"/></spine></package>'],
    ['OEBPS/ch1.xhtml', '<html><body><h1>第一章 雨夜</h1><p>正文内容。</p></body></html>'],
    ['OEBPS/ch2.xhtml', '<html><body><h1>第二章 天明</h1><p>另一章内容。</p></body></html>'],
  ]
  const locals = []
  const centrals = []
  let off = 0
  for (const [name, content] of entries) {
    const raw = Buffer.from(content)
    const data = deflateRawSync(raw)
    const nameBuf = Buffer.from(name)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6); local.writeUInt16LE(8, 8)
    local.writeUInt32LE(crc32(raw), 14); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(raw.length, 22); local.writeUInt16LE(nameBuf.length, 26)
    locals.push(local, nameBuf, data)
    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt16LE(0x0800, 8); central.writeUInt16LE(8, 10)
    central.writeUInt32LE(crc32(raw), 16); central.writeUInt32LE(data.length, 20); central.writeUInt32LE(raw.length, 24); central.writeUInt16LE(nameBuf.length, 28); central.writeUInt32LE(off, 42)
    centrals.push(central, nameBuf)
    off += 30 + nameBuf.length + data.length
  }
  const centralBuf = Buffer.concat(centrals)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0); eocd.writeUInt16LE(entries.length, 8); eocd.writeUInt16LE(entries.length, 10); eocd.writeUInt32LE(centralBuf.length, 12); eocd.writeUInt32LE(off, 16)
  const epub = Buffer.concat([...locals, centralBuf, eocd])
  const { id } = library.importBook({ name: 'dedup.epub', encoding: 'base64', data: epub.toString('base64') })
  const text = library.passage(id, 'medium', 0).text
  assert.equal((text.match(/第一章 雨夜/g) || []).length, 0)
})
