import assert from 'node:assert/strict'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { Library } from '../host/books.js'
import { API_PREFIX, createHandler } from '../host/routes.js'

const SAMPLE = '第一章 起\n\n他走在雨里。灯一盏一盏亮起来。\n\n第二章 落\n\n天亮之前，雨停了。'

/** 起一个真实的 HTTP 服务，验证客户端会用到的那几条接口。 */
async function serve(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'novel-routes-'))
  const library = new Library({ booksDir: path.join(dir, 'books') })
  const server = http.createServer(createHandler(library))
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${server.address().port}${API_PREFIX}`
  if (t) {
    t.after(async () => {
      await new Promise((resolve) => server.close(resolve))
      fs.rmSync(dir, { recursive: true, force: true })
    })
  }
  return {
    library,
    base,
    close: () => new Promise((resolve) => server.close(resolve)),
  }
}

test('接口：空库状态与 404 兜底', async (t) => {
  const app = await serve(t)
  try {
    const res = await fetch(`${app.base}/state`)
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff')
    const state = await res.json()
    assert.deepEqual(state.books, [])
    assert.equal(state.currentBookId, '')
    assert.equal(state.settings.density, 'medium')
    assert.equal((await fetch(`${app.base}/nope`)).status, 404)
  } finally {
    await app.close()
  }
})

test('接口：导入后能取到正文并推进进度', async (t) => {
  const app = await serve(t)
  try {
    const imported = await (
      await fetch(`${app.base}/import`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: '书.txt', encoding: 'utf8', data: SAMPLE }),
      })
    ).json()
    assert.equal(imported.book.title, '书')
    assert.equal(imported.book.counts.short, 2)

    const passage = await (await fetch(`${app.base}/passage?bookId=${encodeURIComponent(imported.id)}&index=0&density=short`)).json()
    assert.equal(passage.chapter, '第一章 起')
    assert.equal(passage.chapters.length, 2)

    const advanced = await (
      await fetch(`${app.base}/advance`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ bookId: imported.id, delta: 1, density: 'short' }),
      })
    ).json()
    assert.equal(advanced.progress.index, 1)

    const chosen = await (
      await fetch(`${app.base}/select`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ bookId: imported.id }),
      })
    ).json()
    assert.equal(chosen.currentBookId, imported.id)

    // 首次导入没显式选书时也能直接读到正文
    const implicit = await (await fetch(`${app.base}/passage?index=0&density=short`)).json()
    assert.equal(implicit.chapter, '第一章 起')
  } finally {
    await app.close()
  }
})

test('接口：设置校验与备份导出', async (t) => {
  const app = await serve(t)
  try {
    const patched = await (
      await fetch(`${app.base}/settings`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ patch: { fontSize: 99, disguise: 'log' } }),
      })
    ).json()
    assert.equal(patched.settings.fontSize, 20)
    assert.equal(patched.settings.disguise, 'log')

    const backup = await (await fetch(`${app.base}/backup?text=0`)).json()
    assert.equal(backup.withText, false)
    assert.ok(Array.isArray(backup.books))
    assert.equal(backup.format, 'novel-reader-backup')

    const bad = await fetch(`${app.base}/import`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'x.pdf', encoding: 'utf8', text: 'x' }),
    })
    assert.equal(bad.status, 400)
  } finally {
    await app.close()
  }
})

test('接口：POST 非对象请求体返回 400，超大请求体返回 413', async (t) => {
  const app = await serve(t)
  for (const route of ['/select', '/advance', '/import', '/delete', '/settings', '/restore']) {
    for (const payload of ['null', '[]', '"str"']) {
      const res = await fetch(`${app.base}${route}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: payload,
      })
      assert.equal(res.status, 400, `${route} ${payload}`)
      assert.equal(res.headers.get('x-content-type-options'), 'nosniff')
    }
  }
  const huge = await fetch(`${app.base}/import`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: 'x'.repeat(20 * 1024 * 1024),
  })
  assert.equal(huge.status, 413)
})
