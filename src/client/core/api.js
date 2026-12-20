import { t } from './i18n.js'

const BASE = '/api/novel-reader'

async function request(path, { method = 'GET', body, keepalive } = {}) {
  const response = await fetch(BASE + path, {
    method,
    credentials: 'same-origin',
    ...(keepalive ? { keepalive: true } : {}),
    headers: body === undefined ? undefined : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }
  if (!response.ok) {
    const message = payload?.error || t('error.request', { status: response.status })
    throw new Error(message)
  }
  return payload
}

export const api = {
  state: () => request('/state'),
  passage: ({ bookId, index, density } = {}) => {
    const query = new URLSearchParams({ outline: '0' })
    if (bookId) query.set('bookId', bookId)
    if (index !== undefined && index !== null) query.set('index', String(index))
    if (density) query.set('density', density)
    const search = query.toString()
    return request(`/passage${search ? `?${search}` : ''}`)
  },
  outline: (bookId, density) => request(`/outline?${new URLSearchParams({ bookId, density })}`),
  advance: (body) => request('/advance', { method: 'POST', body }),
  select: (bookId) => request('/select', { method: 'POST', body: { bookId } }),
  importBook: (body) => request('/import', { method: 'POST', body }),
  remove: (id) => request('/delete', { method: 'POST', body: { id } }),
  settings: (patch, options) => request('/settings', { method: 'POST', body: { patch }, ...options }),
  backup: (withText) => request(`/backup${withText ? '?text=1' : ''}`),
  restore: (backup) => request('/restore', { method: 'POST', body: { backup } }),
}
