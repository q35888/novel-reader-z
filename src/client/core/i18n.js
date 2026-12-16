/**
 * 自带中英文字典：不依赖宿主的 locale 装载顺序，
 * 打包时把 locale/*.json 一起塞进来，任何情况下都有字可显示。
 */
import zh from '../../../locale/zh.json' with { type: 'json' }
import en from '../../../locale/en.json' with { type: 'json' }

const DICTS = { zh, en }

/** 先按扁平键取（"tab.library"），再按层级路径取（"meta.title"）。 */
function lookup(dict, key) {
  if (!dict) return undefined
  if (typeof dict[key] === 'string') return dict[key]
  return key.split('.').reduce((node, part) => (node && typeof node === 'object' ? node[part] : undefined), dict)
}

export function detectLang() {
  const lang = typeof navigator === 'undefined' ? 'zh' : navigator.language || 'zh'
  return /^zh/i.test(lang) ? 'zh' : 'en'
}

export function createT(lang = detectLang()) {
  const dict = /^zh(?:-|$)/i.test(lang) ? DICTS.zh : DICTS.en
  return function t(key, params) {
    let value = lookup(dict, key)
    if (typeof value !== 'string') value = lookup(DICTS.zh, key)
    if (typeof value !== 'string') return key
    if (!params) return value
    return value.replace(/\{(\w+)\}/g, (match, name) =>
      Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match,
    )
  }
}

// 保持回调引用不变，已展开的工具行也能跟随宿主语言。
let translate = createT()
export function setLanguage(lang) { translate = createT(lang) }
export const t = (key, params) => translate(key, params)
