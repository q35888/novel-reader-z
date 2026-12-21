/**
 * 正文排版归一化与快捷方案：只作用于展示层，不篡改书库原文与持久化 offset。
 */
import { DEFAULT_SETTINGS } from './defaults.js'

const CJK = /[\u3400-\u9fff\uf900-\ufaff]/
const LEADING_SPACE = /^[\t \u00a0\u2003\u3000]+/

/**
 * 归一化待渲染的正文文本：
 * - 修复宿主 trim 导致首段顶格而后续自然段缩进两格的错位
 * - 按 textIndent 统一为两格缩进或现代顶格
 * - 保持单文本节点输出，100% 兼容多栏 Range 分页测量
 */
export function formatPassageText(text, { textIndent = 'indent', startsParagraph } = {}) {
  const raw = String(text ?? '')
  if (!raw) return ''
  // 收敛过量空行，保留有意段落留白
  const normalized = raw.replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n')
  const indentUnit = CJK.test(normalized) ? '\u3000\u3000' : '\u2003\u2003'
  const indentFirst = startsParagraph !== false

  const lines = normalized.split('\n')
  const out = []
  let sawContent = false
  for (let i = 0; i < lines.length; i += 1) {
    const cleaned = lines[i].replace(LEADING_SPACE, '').trimEnd()
    if (!cleaned) {
      out.push('')
      continue
    }
    const isFirst = !sawContent
    sawContent = true
    if (textIndent === 'flush') {
      out.push(cleaned)
    } else if (isFirst && !indentFirst) {
      // 段内句号切分后的续行不误加首行缩进
      out.push(cleaned)
    } else {
      out.push(indentUnit + cleaned)
    }
  }
  return out.join('\n')
}

/** 排版页一键方案：仅批量填充既有设置项，不新增持久化字段。 */
export const STYLE_PRESETS = [
  {
    id: 'dsh',
    patch: {
      fontFamily: 'host',
      fontSize: 14,
      lineHeight: 1.85,
      letterSpacing: 0.01,
      textIndent: 'indent',
      inkTone: 'soft',
    },
  },
  {
    id: 'book',
    patch: {
      fontFamily: 'book',
      fontSize: 14.5,
      lineHeight: 1.95,
      letterSpacing: 0.02,
      textIndent: 'indent',
      inkTone: 'soft',
    },
  },
  {
    id: 'compact',
    patch: {
      fontFamily: 'host-code',
      fontSize: 12.5,
      lineHeight: 1.65,
      letterSpacing: 0,
      textIndent: 'flush',
      inkTone: 'muted',
    },
  },
]

export const DEFAULT_STYLE_PATCH = {
  density: DEFAULT_SETTINGS.density,
  fontFamily: DEFAULT_SETTINGS.fontFamily,
  customFont: '',
  fontSize: DEFAULT_SETTINGS.fontSize,
  lineHeight: DEFAULT_SETTINGS.lineHeight,
  letterSpacing: DEFAULT_SETTINGS.letterSpacing,
  textIndent: DEFAULT_SETTINGS.textIndent,
  inkTone: DEFAULT_SETTINGS.inkTone,
}

/** 判断当前排版设置是否命中某一套快捷方案。 */
export function matchesPreset(settings, preset) {
  if (!settings || !preset?.patch) return false
  for (const [key, value] of Object.entries(preset.patch)) {
    const current = settings[key]
    if (typeof value === 'number') {
      if (Math.abs(Number(current) - value) > 0.001) return false
    } else if (current !== value) {
      return false
    }
  }
  return true
}
