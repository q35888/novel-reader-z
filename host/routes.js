/**
 * Host 侧 HTTP 路由：/api/novel-reader/*
 * auth:'required' 由宿主兜住认证，这里只做方法/路径分发与错误归一。
 */
import { Library, LibraryError, MAX_BOOK_BYTES } from './books.js'
import { mergeSettings } from './state.js'
import { normalizeSettings } from '../src/shared/defaults.js'

export const API_PREFIX = '/api/novel-reader'

/** 导入走 JSON，base64 会比原文件大约 4/3，留足余量。 */
const MAX_BODY_BYTES = Math.ceil(MAX_BOOK_BYTES * 1.4) + 2 * 1024 * 1024

class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body),
  })
  res.end(body)
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        reject(new HttpError(413, '请求体超过上限'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8')
      if (!raw) return resolve({})
      try {
        resolve(JSON.parse(raw))
      } catch {
        reject(new HttpError(400, '请求体不是合法 JSON'))
      }
    })
    req.on('error', reject)
  })
}

function densityOf(value, fallback) {
  return ['short', 'medium', 'long'].includes(value) ? value : fallback || 'medium'
}

/**
 * @param {Library} library
 */
export function createHandler(library) {
  const routes = new Map([
    ['GET /state', async () => library.snapshot()],
    ['GET /outline', async (_req, query) => {
      const id = query.get('bookId') || library.currentId()
      if (!id) throw new HttpError(404, '还没有选书')
      return library.outline(id, densityOf(query.get('density'), library.state.settings.density))
    }],

    [
      'GET /passage',
      async (_req, query) => {
        const bookId = query.get('bookId') || library.currentId()
        if (!bookId) throw new HttpError(404, '还没有选书')
        const density = densityOf(query.get('density'), library.state.settings.density)
        const raw = query.get('index')
        const index = raw === null || raw === '' ? undefined : Number(raw)
        if (index !== undefined && !Number.isFinite(index)) throw new HttpError(400, 'index 不是数字')
        return library.passage(bookId, density, index, query.get('outline') !== '0')
      },
    ],

    [
      'POST /select',
      async (req) => {
        const body = await readBody(req)
        const currentBookId = library.setCurrent(body.bookId || '')
        return { currentBookId, books: library.books() }
      },
    ],

    [
      'POST /advance',
      async (req) => {
        const body = await readBody(req)
        const bookId = body.bookId || library.currentId()
        if (!bookId) throw new HttpError(404, '还没有选书')
        const density = densityOf(body.density, library.state.settings.density)
        return library.advance({ bookId, delta: body.delta, index: body.index, density })
      },
    ],

    [
      'POST /import',
      async (req) => {
        const body = await readBody(req)
        const { book, id } = library.importBook(body)
        return { book, id, books: library.books(), currentBookId: library.state.currentBookId }
      },
    ],

    [
      'POST /delete',
      async (req) => {
        const body = await readBody(req)
        const result = library.remove(body.id)
        return { ...result, books: library.books(), currentBookId: library.currentId() }
      },
    ],

    [
      'POST /settings',
      async (req) => {
        const body = await readBody(req)
        const patch = body.patch && typeof body.patch === 'object' ? body.patch : body
        library.state = mergeSettings(library.state, patch)
        library.save()
        return { settings: library.state.settings, normalized: normalizeSettings(library.state.settings) }
      },
    ],

    ['GET /backup', async (_req, query) => library.backup({ withText: query.get('text') === '1' })],

    [
      'POST /restore',
      async (req) => {
        const body = await readBody(req)
        const result = library.restore(body.backup || body)
        return { ...result, books: library.books(), currentBookId: library.state.currentBookId }
      },
    ],
  ])

  return async function handle(req, res) {
    const url = new URL(req.url || '/', 'http://localhost')
    const sub = url.pathname.startsWith(API_PREFIX) ? url.pathname.slice(API_PREFIX.length) || '/' : null
    const method = (req.method || 'GET').toUpperCase()
    const route = sub === null ? null : routes.get(`${method} ${sub}`)
    if (!route) {
      sendJson(res, 404, { error: '未知接口' })
      return
    }
    try {
      sendJson(res, 200, await route(req, url.searchParams))
    } catch (error) {
      const known = error instanceof HttpError || error instanceof LibraryError
      const status = error instanceof HttpError ? error.status : known ? 400 : 500
      sendJson(res, status, { error: error?.message ? String(error.message) : '内部错误' })
    }
  }
}
