/** 正文与预览共用的字体栈，优先对齐 DSH 宿主主题字体变量。 */
export const FONT_STACKS = {
  host: 'var(--dsw-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Helvetica Neue", Helvetica, Arial, sans-serif)',
  'host-code': 'var(--ds-font-family-code, "SF Mono", "JetBrains Mono", "Fira Code", Consolas, "Liberation Mono", Menlo, Courier, "PingFang SC", "Microsoft YaHei", monospace)',
  sans: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif',
  misans: '"MiSans", "HarmonyOS Sans SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
  'noto-sans': '"Noto Sans SC", "Noto Sans CJK SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
  round: '"Tsukushi A Round Gothic", "Tsukushi B Round Gothic", "Hiragino Maru Gothic ProN", "PingFang SC", sans-serif',
  book: 'Charter, Georgia, "Palatino Linotype", Palatino, Baskerville, "Songti SC", "Noto Serif CJK SC", serif',
  serif: '"Songti SC", SimSun, "Noto Serif CJK SC", "Source Han Serif SC", Georgia, serif',
  mincho: '"YuMincho", "Yu Mincho", "Hiragino Mincho ProN", "Songti SC", "Noto Serif CJK SC", serif',
  kai: '"LXGW WenKai", "LXGW WenKai Screen", "Kaiti SC", STKaiti, KaiTi, "Klee", "AR PL UKai CN", serif',
  fangsong: 'STFangsong, FangSong, "FangSong_GB2312", "Songti SC", serif',
  mono: '"JetBrains Mono", ui-monospace, "SF Mono", Menlo, "PingFang SC", monospace',
}

/** 排版页字样卡片分组顺序。 */
export const FONT_GROUPS = [
  { id: 'host', items: ['host', 'host-code'] },
  { id: 'sans', items: ['sans', 'misans', 'noto-sans', 'round'] },
  { id: 'serif', items: ['book', 'serif', 'mincho', 'kai', 'fangsong'] },
  { id: 'other', items: ['mono', 'custom'] },
]

/** 自定义字体的常用本机快捷候选（零网络请求）。 */
export const CUSTOM_FONT_SUGGESTIONS = [
  'PingFang SC',
  'MiSans',
  'Noto Sans SC',
  'LXGW WenKai',
  'Songti SC',
  'Kaiti SC',
  'Charter',
  'Klee',
  'JetBrains Mono',
]

/** 自定义输入只作为单个本地字族名，不解析为 CSS 列表；留空回落到 DSH 宿主字体。 */
export function fontStack({ fontFamily, customFont }) {
  if (fontFamily === 'custom' && customFont?.trim()) {
    return `${JSON.stringify(customFont.trim())}, ${FONT_STACKS.host}`
  }
  return FONT_STACKS[fontFamily] || FONT_STACKS.host
}
