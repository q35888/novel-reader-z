import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import en from '../locale/en.json' with { type: 'json' }
import zh from '../locale/zh.json' with { type: 'json' }
import { createT } from '../src/client/core/i18n.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

test('扁平键与层级键都能取到', () => {
  const t = createT('zh')
  assert.equal(t('tab.library'), '书库')
  assert.equal(t('meta.title'), '小说摸鱼 Z')
  assert.equal(t('region.read'), '读文件')
})

test('英文回退到自身字典，缺键回退键名', () => {
  const t = createT('en')
  assert.equal(t('tab.style'), 'Layout')
  assert.equal(t('meta.title'), 'Novel Reader Z')
  assert.equal(t('no.such.key'), 'no.such.key')
})

test('参数插值', () => {
  const t = createT('zh')
  assert.equal(t('library.imported', { count: 3 }), '已导入 3 本')
  assert.equal(t('library.imported'), '已导入 {count} 本')
})

test('两份字典键集合一致', () => {
  const keys = (dict) => Object.keys(dict).filter((key) => typeof dict[key] === 'string').sort()
  assert.deepEqual(keys(zh), keys(en))
})

test('组件里用到的键都在字典里', () => {
  const files = []
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const target = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(target)
      else if (/\.(jsx?|mjs)$/.test(entry.name)) files.push(target)
    }
  }
  walk(path.join(root, 'src/client'))

  const used = new Set()
  for (const file of files) {
    const source = fs.readFileSync(file, 'utf8')
    for (const match of source.matchAll(/\bt\('([a-z][a-zA-Z0-9.]*)'/g)) used.add(match[1])
  }
  assert.ok(used.size > 20, `只扫到 ${used.size} 个键，正则可能失效`)
  const missing = [...used].filter((key) => typeof zh[key] !== 'string')
  assert.deepEqual(missing, [])
})
