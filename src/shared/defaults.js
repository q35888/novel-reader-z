/**
 * 宿主与客户端共用的默认设置与区域定义。
 * 客户端只读这里导出的常量做界面，宿主用同一份校验落盘数据。
 */

/** 段落密度的视觉宽度上限（em 单位：汉字 1，西文字符 0.5）。 */
export const DENSITY_WIDTH = {
  short: 236,
  medium: 414,
  long: 644,
}

export const DENSITY_ORDER = ['short', 'medium', 'long']

/** 支持导入的扩展名。 */
export const BOOK_EXTS = ['.txt', '.md', '.markdown', '.epub']

/** 触发方式：按住 Option/Alt 点击，或直接点击。 */
export const TRIGGERS = ['alt', 'direct']

/** 伪装抬头样式。 */
export const DISGUISES = ['subtle', 'log', 'bare']

/** 字体风格（保留历史 6 档枚举，新增宿主对齐与多风格阅读字体）。 */
export const FONT_FAMILIES = [
  'host',
  'host-code',
  'sans',
  'misans',
  'noto-sans',
  'round',
  'book',
  'serif',
  'mincho',
  'kai',
  'fangsong',
  'mono',
  'custom',
]

/** 段落首行排版方式：首行缩进两格，或现代顶格。 */
export const TEXT_INDENTS = ['indent', 'flush']

/** 正文墨色深浅：高对比标准、护眼柔和、低调摸鱼。 */
export const INK_TONES = ['standard', 'soft', 'muted']

/** 可启用的小说挂载区域，顺序即界面展示顺序。 */
export const REGIONS = ['command', 'read', 'search', 'edit', 'other', 'think']

/** 工具名 → 区域。未命中的工具归入 other。 */
const REGION_PREFIXES = {
  command: [
    'bash',
    'run_code',
    'terminal_',
    'job_',
    'wait_agent',
    'interrupt_agent',
    'send_message',
    'subagent',
    'workflow',
    'team_task_',
  ],
  read: ['read', 'glob', 'grep', 'lsp', 'list_', 'todo', 'todo_write', 'skill'],
  search: [
    'web_search',
    'web_fetch',
    'dsh_docs',
    'dsh_plugins',
    'session_search',
    'session_event_',
    'session_trace',
    'search_context',
    'decompress',
    'compress',
    'acp_',
  ],
  edit: [
    'edit',
    'write',
    'apply_patch',
    'office_',
    'document_',
    'codex_image_generate',
    'agy_image',
    'present',
  ],
}

/** 判断一次工具调用落进哪个区域。 */
export function regionOfTool(name) {
  const tool = String(name || '')
  for (const [region, prefixes] of Object.entries(REGION_PREFIXES)) {
    for (const prefix of prefixes) {
      if (tool === prefix || tool.startsWith(prefix)) return region
    }
  }
  return 'other'
}

export const DEFAULT_SETTINGS = {
  /** 总开关：关掉后任何地方都不挂小说。 */
  enabled: true,
  /** 'alt' = 按住 Option/Alt 点击；'direct' = 直接点击。 */
  trigger: 'alt',
  /** 允许挂载的区域。 */
  regions: {
    command: true,
    read: true,
    search: true,
    edit: true,
    other: true,
    think: false,
  },
  /** 同一行收起再展开时继续读下一段，而不是回到该行绑定的段落。 */
  continueOnReopen: false,
  /** 伪装抬头：subtle | log | bare。 */
  disguise: 'log',
  /** 日志伪装时显示的前缀。 */
  disguiseLabel: 'trace.log',
  /** Option+H 立即隐藏。 */
  bossKey: true,
  /** 窗口失焦时自动隐藏。 */
  hideOnBlur: false,
  /** 段落密度。 */
  density: 'medium',
  /** 正文字号（px）。 */
  fontSize: 14,
  /** 行高倍数。 */
  lineHeight: 1.85,
  /** 字间距（em）。 */
  letterSpacing: 0.01,
  /** 首行缩进方式：indent | flush。 */
  textIndent: 'indent',
  /** 墨色深浅：standard | soft | muted。 */
  inkTone: 'soft',
  /** 字体风格：默认跟随 DSH 宿主正文。 */
  fontFamily: 'host',
  customFont: '',
  /** 是否在输入框下方显示极简入口。 */
  showDockPill: false,
}

const bool = (value, fallback) => (typeof value === 'boolean' ? value : fallback)

function clampNumber(value, min, max, fallback) {
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, n))
}

function round(value, digits) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function pickEnum(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback
}

/** 把任意输入收敛成一份完整、合法的设置对象。 */
export function normalizeSettings(input) {
  const raw = input && typeof input === 'object' ? input : {}
  const regionsIn = raw.regions && typeof raw.regions === 'object' ? raw.regions : {}
  const regions = {}
  for (const region of REGIONS) {
    regions[region] = bool(regionsIn[region], DEFAULT_SETTINGS.regions[region])
  }
  const label = typeof raw.disguiseLabel === 'string' ? raw.disguiseLabel.trim().slice(0, 32) : ''
  return {
    enabled: bool(raw.enabled, DEFAULT_SETTINGS.enabled),
    trigger: pickEnum(raw.trigger, TRIGGERS, DEFAULT_SETTINGS.trigger),
    regions,
    continueOnReopen: bool(raw.continueOnReopen, DEFAULT_SETTINGS.continueOnReopen),
    disguise: pickEnum(raw.disguise, DISGUISES, DEFAULT_SETTINGS.disguise),
    disguiseLabel: label || DEFAULT_SETTINGS.disguiseLabel,
    bossKey: bool(raw.bossKey, DEFAULT_SETTINGS.bossKey),
    hideOnBlur: bool(raw.hideOnBlur, DEFAULT_SETTINGS.hideOnBlur),
    density: pickEnum(raw.density, DENSITY_ORDER, DEFAULT_SETTINGS.density),
    fontSize: round(clampNumber(raw.fontSize, 11, 20, DEFAULT_SETTINGS.fontSize), 1),
    lineHeight: round(clampNumber(raw.lineHeight, 1.4, 2.4, DEFAULT_SETTINGS.lineHeight), 2),
    letterSpacing: round(clampNumber(raw.letterSpacing, 0, 0.08, DEFAULT_SETTINGS.letterSpacing), 3),
    textIndent: pickEnum(raw.textIndent, TEXT_INDENTS, DEFAULT_SETTINGS.textIndent),
    inkTone: pickEnum(raw.inkTone, INK_TONES, DEFAULT_SETTINGS.inkTone),
    fontFamily: pickEnum(raw.fontFamily, FONT_FAMILIES, DEFAULT_SETTINGS.fontFamily),
    customFont: typeof raw.customFont === 'string' ? raw.customFont.trim().replace(/[\x00-\x1f]/g, '').slice(0, 80) : '',
    showDockPill: bool(raw.showDockPill, DEFAULT_SETTINGS.showDockPill),
  }
}
