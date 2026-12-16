/** 正文与预览共用的字体栈。 */
export const FONT_STACKS = {
  serif: '"Songti SC", SimSun, "Noto Serif CJK SC", "Source Han Serif SC", Georgia, serif',
  sans: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", system-ui, sans-serif',
  kai: '"Kaiti SC", STKaiti, KaiTi, "AR PL UKai CN", serif',
  fangsong: 'STFangsong, FangSong, "FangSong_GB2312", "Songti SC", serif',
  mono: 'ui-monospace, "SF Mono", Menlo, monospace',
}

/** 自定义输入只作为单个本地字族名，不解析为 CSS 列表。 */
export function fontStack({ fontFamily, customFont }) {
  if (fontFamily === 'custom' && customFont?.trim()) {
    return `${JSON.stringify(customFont.trim())}, ${FONT_STACKS.serif}`
  }
  return FONT_STACKS[fontFamily] || FONT_STACKS.serif
}
