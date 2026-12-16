/**
 * state.json 的读写与校验。所有落盘都走「写临时文件再 rename」，
 * 避免进程被杀时留下半截 JSON 把书库读崩。
 */
import fs from 'node:fs'
import path from 'node:path'
import { DEFAULT_SETTINGS, DENSITY_ORDER, normalizeSettings } from '../src/shared/defaults.js'

const STATE_VERSION = 2

export function emptyState() {
  return {
    version: STATE_VERSION,
    currentBookId: '',
    settings: normalizeSettings(DEFAULT_SETTINGS),
    progress: {},
    index: {},
  }
}

export function readState(file) {
  try {
    const raw = fs.readFileSync(file, 'utf8')
    const parsed = JSON.parse(raw)
    return normalizeState(parsed)
  } catch {
    return emptyState()
  }
}

export function normalizeState(input) {
  const base = emptyState()
  if (!input || typeof input !== 'object') return base
  const progress = {}
  if (input.progress && typeof input.progress === 'object') {
    for (const [id, entry] of Object.entries(input.progress)) {
      if (!entry || typeof entry !== 'object') continue
      const index = Number(entry.index)
      const total = Number(entry.total)
      if (!Number.isFinite(index) || index < 0) continue
      progress[id] = {
        index: Math.floor(index),
        total: Number.isFinite(total) && total > 0 ? Math.floor(total) : 0,
        updatedAt: Number.isFinite(Number(entry.updatedAt)) ? Number(entry.updatedAt) : Date.now(),
      }
      if (Number.isSafeInteger(entry.offset) && entry.offset >= 0 && DENSITY_ORDER.includes(entry.density)) {
        Object.assign(progress[id], { offset: entry.offset, density: entry.density })
        if (DENSITY_ORDER.every(d => Number.isSafeInteger(entry.positions?.[d]) && entry.positions[d] >= 0) && Number.isFinite(entry.percent)) {
          Object.assign(progress[id], { positions: entry.positions, percent: entry.percent })
        }
      }
    }
  }
  const index = {}
  if (input.index && typeof input.index === 'object') {
    for (const [id, entry] of Object.entries(input.index)) {
      if (!entry || typeof entry !== 'object') continue
      index[id] = {
        layout: entry.layout,
        size: Number(entry.size) || 0,
        mtime: Number(entry.mtime) || 0,
        title: typeof entry.title === 'string' ? entry.title : '',
        counts: entry.counts && typeof entry.counts === 'object' ? entry.counts : {},
      }
    }
  }
  return {
    version: STATE_VERSION,
    currentBookId: typeof input.currentBookId === 'string' ? input.currentBookId : '',
    settings: normalizeSettings(input.version === 1 ? {
      ...input.settings, continueOnReopen: false,
      disguise: input.settings?.disguise === 'subtle' ? 'log' : input.settings?.disguise,
    } : input.settings),
    progress,
    index,
  }
}

export function writeState(file, state) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const tmp = `${file}.${process.pid}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2))
  fs.renameSync(tmp, file)
}

/** 只更新设置，其余字段原样保留。 */
export function mergeSettings(state, patch) {
  return { ...state, settings: normalizeSettings({ ...state.settings, ...(patch || {}) }) }
}
