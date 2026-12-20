import assert from 'node:assert/strict'
import test from 'node:test'
import { charWidth, remapIndex, segmentBook, splitChapters, textWidth } from '../host/segmenter.js'

test('宽度：汉字算一字，西文算半字', () => {
  assert.equal(charWidth('中'), 1)
  assert.equal(charWidth('a'), 0.55)
  assert.ok(textWidth('中文ab') > 2 && textWidth('中文ab') < 3.5)
})

test('分章：识别「第 N 章」并保留标题', () => {
  const chapters = splitChapters('第一章 雨夜\n\n雨很大。\n\n第二章 清晨\n\n天亮了。')
  assert.equal(chapters.length, 2)
  assert.equal(chapters[0].title, '第一章 雨夜')
  assert.equal(chapters[1].title, '第二章 清晨')
})

test('分章：没有章节标记时退化为等宽分块', () => {
  const text = '很久以前。'.repeat(6000)
  const chapters = splitChapters(text)
  assert.ok(chapters.length > 1)
  assert.match(chapters[0].title, /部分/)
})

test('分段：不会把句子从中间截断', () => {
  const sentence = '他推开门，风灌进来，桌上的纸被吹得到处都是。'
  const chapters = [{ title: '一', text: sentence.repeat(40) }]
  const { passages } = segmentBook(chapters, 'short')
  assert.ok(passages.length > 1)
  for (const passage of passages) {
    // 每段都以句末标点收尾，说明切在句子边界上
    assert.match(passage.text.trim(), /[。！？]$/)
  }
})

test('分段：确定性输出', () => {
  const chapters = [{ title: '一', text: '第一句。第二句。第三句。' }]
  const a = segmentBook(chapters, 'medium')
  const b = segmentBook(chapters, 'medium')
  assert.deepEqual(a, b)
})

test('进度重映射：按百分比落到新总段数', () => {
  assert.equal(remapIndex(0, 100, 50), 0)
  assert.equal(remapIndex(99, 100, 50), 49)
  assert.equal(remapIndex(50, 101, 11), 5)
  assert.equal(remapIndex(10, 0, 20), 0)
})

test('分章：标题以感叹号收尾也要识别（网文常见）', () => {
  const chapters = splitChapters('第108章 云州商会总部\n\n正文一。\n\n第109章 异核装备的强大！\n\n正文二。')
  assert.equal(chapters.length, 2)
  assert.equal(chapters[1].title, '第109章 异核装备的强大！')
})

test('分章：以感叹号收尾的正文句子不算标题', () => {
  const chapters = splitChapters('第108章 云州商会总部\n\n第二章我们就讨论到这里，别再提了！')
  assert.equal(chapters.length, 1)
})

test('分章：逗号收尾的正文行不误判为标题且不吞字', () => {
  const chapters = splitChapters('第一章 起\n正文一。\n第二章的内容还没有写完，明天补\n第三章 落\n正文三。')
  assert.equal(chapters.length, 2)
  assert.match(chapters[0].text, /第二章的内容还没有写完，明天补/)
})

test('分章：Markdown ATX 标题分章且忽略代码块', () => {
  const md = '# 第一节 起\n正文一。\n```\n# 不是标题\n```\n## 第二节 落\n正文二。'
  const chapters = splitChapters(md, { markdown: true })
  assert.equal(chapters.length, 2)
  assert.equal(chapters[0].title, '第一节 起')
  assert.equal(chapters[1].title, '第二节 落')
})

test('分章：超长单章退化分块时保留原标题', () => {
  const chapters = splitChapters(`第一章 独篇\n${'很长的一段文字。'.repeat(2000)}`)
  assert.ok(chapters.length > 1)
  assert.equal(chapters[0].title, `第一章 独篇 (1/${chapters.length})`)
})
