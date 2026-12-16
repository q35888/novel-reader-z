import assert from 'node:assert/strict'
import test from 'node:test'
import { crc32, deflateRawSync } from 'node:zlib'
import { htmlToText, parseEpub } from '../host/epub.js'

/** 造一个最小可用的 EPUB（ZIP 本地头 + 中央目录 + EOCD），用于离线测试解析器。 */
function buildZip(entries) {
  const locals = []
  const centrals = []
  let offset = 0
  for (const [name, content] of entries) {
    const raw = Buffer.from(content)
    const data = deflateRawSync(raw)
    const nameBuf = Buffer.from(name)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0x0800, 6)
    local.writeUInt16LE(8, 8)
    local.writeUInt32LE(crc32(raw), 14)
    local.writeUInt32LE(data.length, 18)
    local.writeUInt32LE(raw.length, 22)
    local.writeUInt16LE(nameBuf.length, 26)
    locals.push(local, nameBuf, data)

    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(20, 4)
    central.writeUInt16LE(20, 6)
    central.writeUInt16LE(0x0800, 8)
    central.writeUInt16LE(8, 10)
    central.writeUInt32LE(crc32(raw), 16)
    central.writeUInt32LE(data.length, 20)
    central.writeUInt32LE(raw.length, 24)
    central.writeUInt16LE(nameBuf.length, 28)
    central.writeUInt32LE(offset, 42)
    centrals.push(central, nameBuf)
    offset += 30 + nameBuf.length + data.length
  }
  const centralBuf = Buffer.concat(centrals)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0)
  eocd.writeUInt16LE(entries.length, 8)
  eocd.writeUInt16LE(entries.length, 10)
  eocd.writeUInt32LE(centralBuf.length, 12)
  eocd.writeUInt32LE(offset, 16)
  return Buffer.concat([...locals, centralBuf, eocd])
}

const OPF = `<?xml version="1.0"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>末世测试书</dc:title>
  </metadata>
  <manifest>
    <item id="c1" href="ch1.xhtml" media-type="application/xhtml+xml"/>
    <item id="c2" href="ch2.xhtml" media-type="application/xhtml+xml"/>
  </manifest>
  <spine>
    <itemref idref="c1"/>
    <itemref idref="c2"/>
  </spine>
</package>`

function sampleEpub() {
  return buildZip([
    ['mimetype', 'application/epub+zip'],
    ['META-INF/container.xml', '<?xml version="1.0"?><container><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'],
    ['OEBPS/content.opf', OPF],
    ['OEBPS/ch1.xhtml', '<html><head><title>第一章 雨夜</title></head><body><h1>第一章 雨夜</h1><p>雨很大。</p><p>他推开门。</p></body></html>'],
    ['OEBPS/ch2.xhtml', '<html><head><title>第二章 清晨</title></head><body><h1>第二章 清晨</h1><p>天亮了。</p></body></html>'],
  ])
}

test('解析 EPUB：标题、章节顺序与正文', () => {
  const { title, chapters } = parseEpub(sampleEpub())
  assert.equal(title, '末世测试书')
  assert.equal(chapters.length, 2)
  assert.equal(chapters[0].title, '第一章 雨夜')
  assert.match(chapters[0].text, /雨很大。/)
  assert.match(chapters[1].text, /天亮了。/)
})

test('非 EPUB 输入报可读错误', () => {
  assert.throws(() => parseEpub(Buffer.from('hello')), /EPUB/)
})

test('html 转文本：去脚本与样式，保留段落换行', () => {
  const text = htmlToText('<style>p{}</style><p>第一段</p><script>x()</script><p>第二段</p>')
  assert.equal(text, '第一段\n\n第二段')
})
