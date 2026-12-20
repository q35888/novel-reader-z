import assert from 'node:assert/strict'
import test from 'node:test'
import { crc32, deflateRawSync } from 'node:zlib'
import { EpubError, htmlToText, parseEpub } from '../host/epub.js'

/** 造一个最小可用的 EPUB（ZIP 本地头 + 中央目录 + EOCD），用于离线测试解析器。 */
function buildZip(entries, { flags = 0x0800 } = {}) {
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
    local.writeUInt16LE(flags, 6)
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
    central.writeUInt16LE(flags, 8)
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

test('html 转文本：自闭合脚本不吞正文、防双重解码、非法实体不抛异常、常用实体还原', () => {
  assert.equal(htmlToText('<script src="a.js"/><p>重要正文</p><script>x()</script>'), '重要正文')
  assert.equal(htmlToText('<style/>正文<style>a{}</style>'), '正文')
  assert.equal(htmlToText('&#38;lt;b&#38;gt;'), '&lt;b&gt;')
  assert.equal(htmlToText('&#x110000;正常&#99999999;'), '\uFFFD正常\uFFFD')
  assert.equal(htmlToText('&ndash;&lsquo;&rsquo;&middot;&copy;a&emsp;b'), '–‘’·©a　b')
})

test('EPUB 防 Zip Bomb：解压超限即时抛 EpubError', () => {
  const bomb = Buffer.alloc(33 * 1024 * 1024, 0x41)
  const epub = buildZip([
    ['META-INF/container.xml', '<container><rootfiles><rootfile full-path="content.opf"/></rootfiles></container>'],
    ['content.opf', '<package><metadata><dc:title>Bomb</dc:title></metadata><manifest><item id="c1" href="c1.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="c1"/></spine></package>'],
    ['c1.xhtml', bomb],
  ])
  assert.ok(epub.length < 200 * 1024)
  assert.throws(() => parseEpub(epub), (err) => err instanceof EpubError && /过大|超限/.test(err.message))
})

test('EPUB 边界：损坏偏移、加密位、encryption.xml、ZIP64 均抛 EpubError', () => {
  const base = sampleEpub()
  const corruptOffset = Buffer.from(base)
  // 破坏第二个条目（META-INF/container.xml）的本地头偏移
  let cdOff = corruptOffset.readUInt32LE(corruptOffset.length - 22 + 16)
  cdOff += 46 + corruptOffset.readUInt16LE(cdOff + 28) + corruptOffset.readUInt16LE(cdOff + 30) + corruptOffset.readUInt16LE(cdOff + 32)
  corruptOffset.writeUInt32LE(0x7fffffff, cdOff + 42)
  assert.throws(() => parseEpub(corruptOffset), (err) => err instanceof EpubError && /越界/.test(err.message))

  const encryptedFlag = buildZip([
    ['META-INF/container.xml', '<container><rootfiles><rootfile full-path="content.opf"/></rootfiles></container>'],
  ], { flags: 0x0801 })
  assert.throws(() => parseEpub(encryptedFlag), (err) => err instanceof EpubError && /加密/.test(err.message))

  const drmEpub = buildZip([
    ['META-INF/container.xml', '<container><rootfiles><rootfile full-path="OEBPS/content.opf"/></rootfiles></container>'],
    ['META-INF/encryption.xml', '<encryption><EncryptedData><CipherData><CipherReference URI="OEBPS/ch1.xhtml"/></CipherData></EncryptedData></encryption>'],
    ['OEBPS/content.opf', OPF],
    ['OEBPS/ch1.xhtml', '<html><body><p>encrypted</p></body></html>'],
  ])
  assert.throws(() => parseEpub(drmEpub), (err) => err instanceof EpubError && /加密|DRM/.test(err.message))

  const zip64 = Buffer.from(base)
  zip64.writeUInt16LE(0xffff, zip64.length - 22 + 10)
  assert.throws(() => parseEpub(zip64), (err) => err instanceof EpubError && /ZIP64/.test(err.message))
})

test('EPUB 容错：XML 命名空间、注释剥离、非法 % URI、GB18030 章节', () => {
  const nsZip = buildZip([
    ['META-INF/container.xml', '<ocf:container><ocf:rootfiles><!-- <ocf:rootfile full-path="bad.opf"/> --><ocf:rootfile full-path="OEBPS/content.opf"/></ocf:rootfiles></ocf:container>'],
    ['OEBPS/content.opf', '<opf:package><opf:metadata><dc:title>命名空间测试</dc:title></opf:metadata><opf:manifest><opf:item id="c1" href="ch%2.xhtml" media-type="application/xhtml+xml"/></opf:manifest><opf:spine><!-- <opf:itemref idref="c1"/> --><opf:itemref idref="c1"/></opf:spine></opf:package>'],
    // GB18030 的「第一章 测试正文。」
    ['OEBPS/ch%2.xhtml', Buffer.concat([
      Buffer.from('<?xml version="1.0" encoding="gb18030"?><html><body><p>', 'latin1'),
      Buffer.from([0xb5, 0xda, 0xd2, 0xbb, 0xd5, 0xc2, 0x20, 0xb2, 0xe2, 0xca, 0xd4, 0xd5, 0xfd, 0xce, 0xc4, 0xa1, 0xa3]),
      Buffer.from('</p></body></html>', 'latin1'),
    ])],
  ])
  const parsed = parseEpub(nsZip)
  assert.equal(parsed.title, '命名空间测试')
  assert.equal(parsed.chapters.length, 1)
  assert.match(parsed.chapters[0].text, /第一章 测试正文。/)
})
