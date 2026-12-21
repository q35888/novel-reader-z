/* 由 src/client/ 构建，勿手改。运行 npm run build。 */
window.__ModuleLoader__.load({
  id: 'novel-reader-z',
  factory(require) {
    var module = { exports: {} };
    var exports = module.exports;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// src/client/index.jsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var import_react13 = __toESM(require("react"), 1);

// src/client/console/ConsoleView.jsx
var import_react10 = __toESM(require("react"), 1);

// src/client/core/chapters.js
var CN_DIGITS = { 零: 0, "〇": 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
var CN_UNITS = { 十: 10, 百: 100, 千: 1e3, 万: 1e4 };
var VOLUME_PREFIX = /^第\s*(?:[0-9]+|[零〇一二两三四五六七八九十百千万]+)\s*卷\s*/;
var CHAPTER_PREFIX = /^\s*第\s*([0-9]+|[零〇一二两三四五六七八九十百千万]+)\s*(?:章|节|回|卷|篇|集|幕|部(?!分))/;
function chineseToInt(text) {
  if (!/[十百千万]/.test(text)) return Number([...text].map((ch) => CN_DIGITS[ch]).join(""));
  let total = 0;
  let section = 0;
  let number = 0;
  for (const char of text) {
    if (Object.prototype.hasOwnProperty.call(CN_DIGITS, char)) {
      number = CN_DIGITS[char];
      continue;
    }
    const unit = CN_UNITS[char];
    if (!unit) continue;
    if (unit === 1e4) {
      total += (section + number) * unit;
      section = 0;
    } else {
      section += (number || 1) * unit;
    }
    number = 0;
  }
  return total + section + number;
}
function tokenToInt(token) {
  if (/^\d+$/.test(token)) return Number(token);
  return chineseToInt(token);
}
function normalize(value) {
  return String(value ?? "").normalize("NFKC").trim().toLowerCase();
}
function chapterNumber(title) {
  const text = normalize(title);
  const withoutVolume = text.replace(VOLUME_PREFIX, "");
  const match = withoutVolume !== text && (withoutVolume.match(CHAPTER_PREFIX) || withoutVolume.match(/^chapter\s+(\d+)\b/)) || text.match(CHAPTER_PREFIX) || text.match(/^chapter\s+(\d+)\b/);
  if (!match) return null;
  const value = tokenToInt(match[1]);
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}
function queryNumber(text) {
  const match = text.match(/^第?\s*([0-9]+|[零〇一二两三四五六七八九十百千万]+)\s*(?:章|节|回|卷|篇|集|幕|部)?$/) || text.match(/^chapter\s+(\d+)$/);
  if (!match) return null;
  const value = tokenToInt(match[1]);
  return Number.isSafeInteger(value) ? value : -1;
}
function chapterAt(items, index) {
  let low = 0;
  let high = items.length - 1;
  let found = -1;
  while (low <= high) {
    const middle = low + high >> 1;
    if (items[middle].index <= index) {
      found = middle;
      low = middle + 1;
    } else {
      high = middle - 1;
    }
  }
  return found;
}
function filterChapters(items, query) {
  const text = normalize(query);
  if (!text) return items;
  const wanted = queryNumber(text);
  if (wanted === null) return items.filter((item) => normalize(item.title).includes(text));
  let numbered = false;
  const matched = items.filter((item) => {
    const n = chapterNumber(item.title);
    if (n !== null) numbered = true;
    return n === wanted;
  });
  return !numbered && wanted > 0 && wanted <= items.length ? [items[wanted - 1]] : matched;
}
function resolveChapter(items, query, matches = filterChapters(items, query)) {
  return normalize(query) && matches.length === 1 ? items.indexOf(matches[0]) : -1;
}
function chapterRange(items, start, size) {
  const end = Math.min(start + size, items.length);
  if (start >= end) return null;
  const first = chapterNumber(items[start].title);
  if (first === null) return null;
  for (let i = start + 1; i < end; i++) {
    if (chapterNumber(items[i].title) !== first + i - start) return null;
  }
  return [first, first + (end - start - 1)];
}
function chapterPage(items, current, requested) {
  const size = 100;
  const count = Math.ceil(items.length / size);
  const page = Math.max(0, Math.min(count - 1, requested ?? Math.floor(current / size)));
  const start = page * size;
  return { page, count, size, start, rows: items.slice(start, start + size) };
}

// src/client/core/library.js
function bookProgress(book, entry, density) {
  const saved = entry ?? book.progress;
  const total = book.counts?.[density] || saved?.total || 0;
  const index = Math.max(0, Math.min(total - 1, saved?.positions?.[density] ?? saved?.index ?? 0));
  const percent = Number.isFinite(saved?.percent) ? saved.percent : total > 1 ? Math.round(100 * index / (total - 1)) : 0;
  return { index, total, percent };
}
function bookChoices(books) {
  const counts = /* @__PURE__ */ new Map();
  for (const { title } of books) counts.set(title, (counts.get(title) || 0) + 1);
  return books.map(({ title, name }) => counts.get(title) > 1 ? `${title} · ${name}` : title);
}
function shelfBooks(books, progress, shelf, query) {
  const text = query.trim().toLowerCase();
  return books.filter((book) => {
    const saved = progress[book.id] ?? book.progress;
    const status = saved?.percent === 100 ? "finished" : saved?.updatedAt || saved?.index ? "reading" : "unread";
    return (shelf === "all" || status === shelf) && (!text || `${book.title} ${book.name}`.toLowerCase().includes(text));
  });
}

// src/shared/defaults.js
var DENSITY_ORDER = ["short", "medium", "long"];
var BOOK_EXTS = [".txt", ".md", ".markdown", ".epub"];
var TRIGGERS = ["alt", "direct"];
var DISGUISES = ["subtle", "log", "bare"];
var FONT_FAMILIES = [
  "host",
  "host-code",
  "sans",
  "misans",
  "noto-sans",
  "round",
  "book",
  "serif",
  "mincho",
  "kai",
  "fangsong",
  "mono",
  "custom"
];
var TEXT_INDENTS = ["indent", "flush"];
var INK_TONES = ["standard", "soft", "muted"];
var REGIONS = ["command", "read", "search", "edit", "other", "think"];
var REGION_PREFIXES = {
  command: [
    "bash",
    "run_code",
    "terminal_",
    "job_",
    "wait_agent",
    "interrupt_agent",
    "send_message",
    "subagent",
    "workflow",
    "team_task_"
  ],
  read: ["read", "glob", "grep", "lsp", "list_", "todo", "todo_write", "skill"],
  search: [
    "web_search",
    "web_fetch",
    "dsh_docs",
    "dsh_plugins",
    "session_search",
    "session_event_",
    "session_trace",
    "search_context",
    "decompress",
    "compress",
    "acp_"
  ],
  edit: [
    "edit",
    "write",
    "apply_patch",
    "office_",
    "document_",
    "codex_image_generate",
    "agy_image",
    "present"
  ]
};
function regionOfTool(name) {
  const tool = String(name || "");
  for (const [region, prefixes] of Object.entries(REGION_PREFIXES)) {
    for (const prefix of prefixes) {
      if (tool === prefix || tool.startsWith(prefix)) return region;
    }
  }
  return "other";
}
var DEFAULT_SETTINGS = {
  /** 总开关：关掉后任何地方都不挂小说。 */
  enabled: true,
  /** 'alt' = 按住 Option/Alt 点击；'direct' = 直接点击。 */
  trigger: "alt",
  /** 允许挂载的区域。 */
  regions: {
    command: true,
    read: true,
    search: true,
    edit: true,
    other: true,
    think: false
  },
  /** 同一行收起再展开时继续读下一段，而不是回到该行绑定的段落。 */
  continueOnReopen: false,
  /** 伪装抬头：subtle | log | bare。 */
  disguise: "log",
  /** 日志伪装时显示的前缀。 */
  disguiseLabel: "trace.log",
  /** Option+H 立即隐藏。 */
  bossKey: true,
  /** 窗口失焦时自动隐藏。 */
  hideOnBlur: false,
  /** 段落密度。 */
  density: "medium",
  /** 正文字号（px）。 */
  fontSize: 14,
  /** 行高倍数。 */
  lineHeight: 1.85,
  /** 字间距（em）。 */
  letterSpacing: 0.01,
  /** 首行缩进方式：indent | flush。 */
  textIndent: "indent",
  /** 墨色深浅：standard | soft | muted。 */
  inkTone: "soft",
  /** 字体风格：默认跟随 DSH 宿主正文。 */
  fontFamily: "host",
  customFont: "",
  /** 是否在输入框下方显示极简入口。 */
  showDockPill: false
};
var bool = (value, fallback) => typeof value === "boolean" ? value : fallback;
function clampNumber(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}
function round(value, digits) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}
function pickEnum(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}
function normalizeSettings(input) {
  const raw = input && typeof input === "object" ? input : {};
  const regionsIn = raw.regions && typeof raw.regions === "object" ? raw.regions : {};
  const regions = {};
  for (const region of REGIONS) {
    regions[region] = bool(regionsIn[region], DEFAULT_SETTINGS.regions[region]);
  }
  const label = typeof raw.disguiseLabel === "string" ? raw.disguiseLabel.trim().slice(0, 32) : "";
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
    customFont: typeof raw.customFont === "string" ? raw.customFont.trim().replace(/[\x00-\x1f]/g, "").slice(0, 80) : "",
    showDockPill: bool(raw.showDockPill, DEFAULT_SETTINGS.showDockPill)
  };
}

// locale/zh.json
var zh_default = {
  meta: {
    title: "小说摸鱼 Z",
    description: "按住 Option 或 Alt 展开工具行，阅读本地 TXT、MD 和 EPUB 小说。在设置 → Novel Reader 里换书、选章和调整排版。不向模型发送正文。",
    detail: "docs/DETAIL.zh.md"
  },
  "settings.title": "Novel Reader",
  "settings.saving": "保存中…",
  "settings.saved": "已保存",
  "settings.saveFailed": "设置未保存",
  "common.cancel": "取消",
  "common.retry": "重试",
  "tab.shelf": "书架",
  "tab.library": "书库",
  "tab.stealth": "隐蔽",
  "tab.style": "排版",
  "now.empty": "还没有选书",
  "now.book": "当前小说",
  "now.switch": "切换当前小说",
  "now.change": "换书",
  "now.switching": "换书中…",
  "now.switched": "已换书",
  "console.loading": "读取中",
  "summary.empty": "未选书",
  "shelf.choose": "选择书架",
  "shelf.manage": "书架管理",
  "shelf.manage.short": "管理",
  "shelf.done": "完成",
  "shelf.add": "导入",
  "shelf.drop": "松开以导入书架",
  "shelf.refreshed": "书架已刷新",
  "shelf.all": "全部 {count}",
  "shelf.reading": "在读",
  "shelf.unread": "未读",
  "shelf.finished": "已读完",
  "shelf.current": "当前",
  "shelf.progress": "第 {index} / {total} 段 · {percent}%",
  "shelf.search": "搜索书名或文件名",
  "shelf.noMatch": "没有匹配的小说",
  "shelf.empty": "这个书架还没有书",
  "shelf.reset": "查看全部",
  "shelf.select": "选读",
  "shelf.open": "去书架",
  "shelf.remove": "删除《{title}》",
  "shelf.warning": "将永久删除书库中的“{name}”和阅读进度。",
  "chapter.prev": "上一章",
  "chapter.next": "下一章",
  "chapter.empty": "暂无章节",
  "chapter.search": "输入章号或章节名",
  "chapter.locate": "定位当前章",
  "chapter.current": "当前章",
  "chapter.jump": "跳转",
  "chapter.jumping": "跳转中…",
  "chapter.jumped": "已跳转",
  "chapter.failed": "跳转失败，请重试",
  "chapter.count": "共 {count} 章",
  "chapter.matches": "找到 {count} 章",
  "chapter.noMatch": "没有匹配的章节",
  "chapter.clear": "清空搜索",
  "chapter.group": "目录范围",
  "chapter.group.n": "第 {n} 组",
  "chapter.range": "第 {numbers} 章",
  "chapter.group.prev": "上一组",
  "chapter.group.next": "下一组",
  "library.import": "导入小说",
  "library.importing": "导入中",
  "library.import.hint": "可拖入 TXT、MD、EPUB，每本最多 12 MB",
  "library.tooLarge": "文件超过 12 MB",
  "library.imported": "已导入 {count} 本",
  "library.deleting": "删除中…",
  "library.deleted": "已删除",
  "library.import.fail": "导入失败",
  "library.empty": "书架是空的",
  "library.toc": "目录",
  "library.toc.fail": "目录读取失败",
  "library.loading": "载入中",
  "library.delete": "删除",
  "library.delete.confirm": "确认删除",
  "library.dir": "书库目录",
  "library.refresh": "刷新",
  "style.fontFamily.host": "跟随 DSH",
  "style.fontFamily.host-code": "DSH 代码",
  "style.fontFamily.sans": "苹方黑体",
  "style.fontFamily.misans": "MiSans",
  "style.fontFamily.noto-sans": "思源黑体",
  "style.fontFamily.round": "筑紫圆体",
  "style.fontFamily.book": "典雅书宋",
  "style.fontFamily.serif": "宋体",
  "style.fontFamily.mincho": "明朝体",
  "style.fontFamily.kai": "楷体",
  "style.fontFamily.fangsong": "仿宋",
  "style.fontFamily.mono": "等宽",
  "style.fontFamily.custom": "自定义",
  "style.fontGroup.host": "宿主字体",
  "style.fontGroup.sans": "无衬线",
  "style.fontGroup.serif": "衬线与书风",
  "style.fontGroup.other": "等宽与自定义",
  "style.fontSample": "永 Aa",
  "style.recommended": "推荐",
  "style.customFont": "字体名",
  "style.customFont.hint": "输入本机已装字体名，留空或未命中时跟随 DSH",
  "style.customFont.placeholder": "例如 霞鹜文楷、MiSans",
  "style.customFont.suggestions": "常用本机字体",
  "style.customFont.matched": "已匹配本机字体",
  "style.customFont.missing": "未检测到该字体，已回落",
  "style.presets": "快捷方案",
  "style.preset.dsh": "对齐 DSH",
  "style.preset.book": "护眼书风",
  "style.preset.compact": "紧凑隐蔽",
  "style.reset": "恢复默认",
  "style.textIndent": "段落首行",
  "style.textIndent.indent": "首行缩进",
  "style.textIndent.flush": "顶格对齐",
  "style.letterSpacing": "字距",
  "style.inkTone": "墨色",
  "style.inkTone.standard": "标准",
  "style.inkTone.soft": "柔和",
  "style.inkTone.muted": "低调",
  "style.preview.theme": "预览主题",
  "style.preview.auto": "跟随",
  "style.preview.light": "浅色",
  "style.preview.dark": "深色",
  "style.preview.book": "示例书籍",
  "style.preview.chapter": "第 48 章 夜雨",
  "style.decrease": "减小",
  "style.increase": "增大",
  "stealth.open": "阅读入口",
  "stealth.privacy": "显示与隐藏",
  "stealth.enabled": "启用行内阅读",
  "stealth.trigger": "触发方式",
  "stealth.trigger.hint": "普通点击只展开原文",
  "stealth.direct.hint": "展开工具行时同时显示小说",
  "stealth.trigger.alt": "Option + 点击",
  "stealth.trigger.direct": "直接点击",
  "stealth.regions": "可阅读的位置",
  "stealth.continue": "再次展开时翻页",
  "stealth.continue.hint": "重新打开同一行时自动翻到下一页",
  "stealth.disguise": "阅读栏标题",
  "stealth.disguise.hint": "日志样式不显示书名和章节",
  "stealth.disguise.subtle": "书名",
  "stealth.disguise.log": "日志",
  "stealth.disguise.bare": "隐藏",
  "stealth.disguiseLabel": "前缀",
  "stealth.preview": "抬头效果",
  "stealth.bossKey": "老板键",
  "stealth.bossKey.hint": "立即隐藏全部阅读元素",
  "stealth.hideOnBlur": "切出窗口时隐藏",
  "stealth.dock": "在输入框下方显示小说入口",
  "region.command": "命令",
  "region.read": "读文件",
  "region.search": "搜索",
  "region.edit": "改文件",
  "region.other": "其他工具",
  "region.think": "思考",
  "style.text": "正文排版",
  "style.density": "每段长度",
  "style.density.short": "短",
  "style.density.medium": "中",
  "style.density.long": "长",
  "style.fontSize": "字号",
  "style.lineHeight": "行距",
  "style.fontFamily": "字体",
  "style.preview.sample": "雨停的时候，屋檐上还在滴水。她把书翻到折角那一页，顺着台灯光往下读。\n“天快亮了，先歇会儿吧。”门外传来轻声提醒，她却只是笑笑，翻开了第 48 页。",
  "style.backup": "进度备份",
  "style.backup.hint": "导出书目和阅读进度，不含正文",
  "style.export": "导出进度",
  "style.export.done": "已开始导出",
  "style.restore": "恢复备份",
  "backup.invalid": "无法识别备份，请选择阅读器导出的 JSON 文件。",
  "backup.tooLarge": "备份超过 18 MB，请使用不含正文的进度备份。",
  "backup.preview": "预计恢复",
  "backup.counts": "新增 {added} 本书 · 更新 {merged} 条进度 · 跳过 {skipped} 本书",
  "backup.kept": "保留本机相同或更新的 {kept} 条进度。",
  "backup.missing": "缺少原书或文件无法读取。请先导入同名原书，再恢复进度。",
  "backup.rule": "已有书籍不会被替换，只恢复比本机更新的进度。",
  "backup.unchanged": "没有需要恢复的内容。",
  "backup.confirm": "确认恢复",
  "backup.restoring": "恢复中…",
  "backup.finished": "恢复完成",
  "style.fail": "操作失败",
  "pill.label": "小说",
  "panel.title": "小说",
  "common.close": "关闭",
  "passage.prev": "上一段",
  "passage.next": "下一段",
  "page.prev": "上一页",
  "page.next": "下一页",
  "passage.pages": "段内页码",
  "passage.finished": "已读完",
  "passage.close": "收起",
  "passage.openPanel": "打开书架与排版",
  "passage.loading": "载入中",
  "passage.empty": "在设置 → Novel Reader → 书架中导入小说",
  "passage.error": "读取失败",
  "passage.end": "到头了",
  "passage.untitled": "未命名",
  "passage.next.done": "下一段",
  "passage.prev.done": "上一段",
  "library.invalid": "{count} 个文件无法解析，已跳过",
  "error.request": "请求失败（{status}）"
};

// locale/en.json
var en_default = {
  meta: {
    title: "Novel Reader Z",
    description: "Hold Option or Alt and expand a tool row to read a local TXT, MD or EPUB novel. Choose books, chapters and type settings under Settings → Novel Reader. No text is sent to a model.",
    detail: "docs/DETAIL.md"
  },
  "settings.title": "Novel Reader",
  "settings.saving": "Saving…",
  "settings.saved": "Saved",
  "settings.saveFailed": "Not saved",
  "common.cancel": "Cancel",
  "common.retry": "Retry",
  "tab.shelf": "Shelf",
  "tab.library": "Library",
  "tab.stealth": "Stealth",
  "tab.style": "Layout",
  "now.empty": "No book selected",
  "now.book": "Current book",
  "now.switch": "Switch current book",
  "now.change": "Switch",
  "now.switching": "Switching…",
  "now.switched": "Book changed",
  "console.loading": "Loading",
  "summary.empty": "No book",
  "shelf.choose": "Choose shelf",
  "shelf.manage": "Manage shelf",
  "shelf.manage.short": "Manage",
  "shelf.done": "Done",
  "shelf.add": "Import",
  "shelf.drop": "Drop to add to shelf",
  "shelf.refreshed": "Shelf refreshed",
  "shelf.all": "All {count}",
  "shelf.reading": "Reading",
  "shelf.unread": "Unread",
  "shelf.finished": "Finished",
  "shelf.current": "Current",
  "shelf.progress": "Passage {index} / {total} · {percent}%",
  "shelf.search": "Title or filename",
  "shelf.noMatch": "No matching books",
  "shelf.empty": "No books on this shelf",
  "shelf.reset": "Show all",
  "shelf.select": "Read",
  "shelf.open": "Open shelf",
  "shelf.remove": "Delete {title}",
  "shelf.warning": "This permanently deletes “{name}” from the library and removes its reading progress.",
  "chapter.prev": "Previous",
  "chapter.next": "Next",
  "chapter.empty": "No chapters available",
  "chapter.search": "Chapter number or title",
  "chapter.locate": "Locate current",
  "chapter.current": "Current",
  "chapter.jump": "Jump",
  "chapter.jumping": "Opening…",
  "chapter.jumped": "Chapter opened",
  "chapter.failed": "Could not open chapter. Try again.",
  "chapter.count": "Chapters: {count}",
  "chapter.matches": "Matches: {count}",
  "chapter.noMatch": "No matching chapters",
  "chapter.clear": "Clear search",
  "chapter.group": "Chapter range",
  "chapter.group.n": "Group {n}",
  "chapter.range": "Ch. {numbers}",
  "chapter.group.prev": "Previous group",
  "chapter.group.next": "Next group",
  "library.import": "Import books",
  "library.importing": "Importing",
  "library.import.hint": "Drop TXT, MD or EPUB files here. Up to 12 MB each.",
  "library.tooLarge": "File exceeds 12 MB",
  "library.imported": "Imported: {count}",
  "library.deleting": "Deleting…",
  "library.deleted": "Deleted",
  "library.import.fail": "Import failed",
  "library.empty": "Library is empty",
  "library.toc": "Chapters",
  "library.toc.fail": "Could not read chapters",
  "library.loading": "Loading",
  "library.delete": "Delete",
  "library.delete.confirm": "Confirm",
  "library.dir": "Library folder",
  "library.refresh": "Refresh",
  "style.fontFamily.host": "Match DSH",
  "style.fontFamily.host-code": "DSH Code",
  "style.fontFamily.sans": "PingFang",
  "style.fontFamily.misans": "MiSans",
  "style.fontFamily.noto-sans": "Noto Sans",
  "style.fontFamily.round": "Round",
  "style.fontFamily.book": "Book Serif",
  "style.fontFamily.serif": "Song",
  "style.fontFamily.mincho": "Mincho",
  "style.fontFamily.kai": "Kai",
  "style.fontFamily.fangsong": "Fangsong",
  "style.fontFamily.mono": "Mono",
  "style.fontFamily.custom": "Custom",
  "style.fontGroup.host": "Host",
  "style.fontGroup.sans": "Sans",
  "style.fontGroup.serif": "Serif & Script",
  "style.fontGroup.other": "Mono & Custom",
  "style.fontSample": "Aa 永",
  "style.recommended": "Match",
  "style.customFont": "Font name",
  "style.customFont.hint": "Installed font family; falls back to DSH when blank or missing",
  "style.customFont.placeholder": "e.g. MiSans, Charter",
  "style.customFont.suggestions": "Local presets",
  "style.customFont.matched": "Found locally",
  "style.customFont.missing": "Not found locally; using fallback",
  "style.presets": "Presets",
  "style.preset.dsh": "Match DSH",
  "style.preset.book": "Editorial",
  "style.preset.compact": "Compact",
  "style.reset": "Reset",
  "style.textIndent": "Paragraph",
  "style.textIndent.indent": "Indent",
  "style.textIndent.flush": "Flush",
  "style.letterSpacing": "Tracking",
  "style.inkTone": "Ink",
  "style.inkTone.standard": "Crisp",
  "style.inkTone.soft": "Soft",
  "style.inkTone.muted": "Muted",
  "style.preview.theme": "Preview theme",
  "style.preview.auto": "Auto",
  "style.preview.light": "Light",
  "style.preview.dark": "Dark",
  "style.preview.book": "Sample Book",
  "style.preview.chapter": "Ch. 48 Rain",
  "style.decrease": "Decrease",
  "style.increase": "Increase",
  "stealth.open": "Reading controls",
  "stealth.privacy": "Visibility",
  "stealth.enabled": "Enable inline reading",
  "stealth.trigger": "Trigger",
  "stealth.trigger.hint": "A plain click shows only the original text",
  "stealth.direct.hint": "Expanding a tool row also shows the book",
  "stealth.trigger.alt": "Option + click",
  "stealth.trigger.direct": "Plain click",
  "stealth.regions": "Attach to",
  "stealth.continue": "Advance on reopen",
  "stealth.continue.hint": "Reopening the same row turns the page",
  "stealth.disguise": "Header style",
  "stealth.disguise.hint": "The log style looks like command output",
  "stealth.disguise.subtle": "Title",
  "stealth.disguise.log": "Log",
  "stealth.disguise.bare": "Bare",
  "stealth.disguiseLabel": "Prefix",
  "stealth.preview": "Header preview",
  "stealth.bossKey": "Panic key",
  "stealth.bossKey.hint": "Hide all reading panels instantly",
  "stealth.hideOnBlur": "Hide on blur",
  "stealth.dock": "Composer entry",
  "region.command": "Commands",
  "region.read": "Files",
  "region.search": "Search",
  "region.edit": "Edits",
  "region.other": "Other tools",
  "region.think": "Reasoning",
  "style.text": "Reading layout",
  "style.density": "Passage length",
  "style.density.short": "Short",
  "style.density.medium": "Medium",
  "style.density.long": "Long",
  "style.fontSize": "Font size",
  "style.lineHeight": "Line height",
  "style.fontFamily": "Typeface",
  "style.preview.sample": "The rain had stopped, yet the eaves still dripped. She turned to the folded page and read on under the quiet desk lamp.\n“Dawn is near—rest a while,” came a voice outside. She smiled and turned to page 48.",
  "style.backup": "Reading progress",
  "style.backup.hint": "Exports book names and progress, not the text.",
  "style.export": "Export progress",
  "style.export.done": "Export started",
  "style.restore": "Restore backup",
  "backup.invalid": "Choose a JSON backup exported by the reader.",
  "backup.tooLarge": "Backup exceeds 18 MB. Use a progress-only backup.",
  "backup.preview": "Restore preview",
  "backup.counts": "Books added: {added} · Progress updates: {merged} · Books skipped: {skipped}",
  "backup.kept": "Local progress is the same or newer for {kept} entries.",
  "backup.missing": "Some books are missing or unreadable. Import the original files with matching names, then restore again.",
  "backup.rule": "Existing files are kept. Only newer progress is restored.",
  "backup.unchanged": "Nothing to restore.",
  "backup.confirm": "Confirm restore",
  "backup.restoring": "Restoring…",
  "backup.finished": "Restore complete",
  "style.fail": "Action failed",
  "pill.label": "Novel",
  "panel.title": "Novel",
  "common.close": "Close",
  "passage.prev": "Previous passage",
  "passage.next": "Next passage",
  "page.prev": "Previous page",
  "page.next": "Next page",
  "passage.pages": "Page within passage",
  "passage.finished": "The end",
  "passage.close": "Close",
  "passage.openPanel": "Open shelf & layout",
  "passage.loading": "Loading",
  "passage.empty": "Import a book in Settings → Novel Reader → Shelf.",
  "passage.error": "Could not load",
  "passage.end": "The end",
  "passage.untitled": "Untitled",
  "passage.next.done": "Next",
  "passage.prev.done": "Previous",
  "library.invalid": "{count} files could not be parsed and were skipped",
  "error.request": "Request failed ({status})"
};

// src/client/core/i18n.js
var DICTS = { zh: zh_default, en: en_default };
function lookup(dict, key) {
  if (!dict) return void 0;
  if (typeof dict[key] === "string") return dict[key];
  return key.split(".").reduce((node, part) => node && typeof node === "object" ? node[part] : void 0, dict);
}
function detectLang() {
  const lang = typeof navigator === "undefined" ? "zh" : navigator.language || "zh";
  return /^zh/i.test(lang) ? "zh" : "en";
}
function createT(lang = detectLang()) {
  const dict = /^zh(?:-|$)/i.test(lang) ? DICTS.zh : DICTS.en;
  return function t2(key, params) {
    let value = lookup(dict, key);
    if (typeof value !== "string") value = lookup(DICTS.zh, key);
    if (typeof value !== "string") return key;
    if (!params) return value;
    return value.replace(
      /\{(\w+)\}/g,
      (match, name) => Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match
    );
  };
}
var translate = createT();
function setLanguage(lang) {
  translate = createT(lang);
}
var t = (key, params) => translate(key, params);

// src/client/core/api.js
var BASE = "/api/novel-reader";
async function request(path, { method = "GET", body, keepalive } = {}) {
  const response = await fetch(BASE + path, {
    method,
    credentials: "same-origin",
    ...keepalive ? { keepalive: true } : {},
    headers: body === void 0 ? void 0 : { "content-type": "application/json" },
    body: body === void 0 ? void 0 : JSON.stringify(body)
  });
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok) {
    const message = payload?.error || t("error.request", { status: response.status });
    throw new Error(message);
  }
  return payload;
}
var api = {
  state: () => request("/state"),
  passage: ({ bookId: bookId2, index, density } = {}) => {
    const query = new URLSearchParams({ outline: "0" });
    if (bookId2) query.set("bookId", bookId2);
    if (index !== void 0 && index !== null) query.set("index", String(index));
    if (density) query.set("density", density);
    const search = query.toString();
    return request(`/passage${search ? `?${search}` : ""}`);
  },
  outline: (bookId2, density) => request(`/outline?${new URLSearchParams({ bookId: bookId2, density })}`),
  advance: (body) => request("/advance", { method: "POST", body }),
  select: (bookId2) => request("/select", { method: "POST", body: { bookId: bookId2 } }),
  importBook: (body) => request("/import", { method: "POST", body }),
  remove: (id) => request("/delete", { method: "POST", body: { id } }),
  settings: (patch, options) => request("/settings", { method: "POST", body: { patch }, ...options }),
  backup: (withText) => request(`/backup${withText ? "?text=1" : ""}`),
  restore: (backup) => request("/restore", { method: "POST", body: { backup } })
};

// src/client/core/store.js
var EMPTY = {
  ready: false,
  loading: false,
  error: "",
  saveStatus: "",
  saveError: "",
  libraryVersion: 0,
  dir: "",
  books: [],
  currentBookId: "",
  settings: normalizeSettings(DEFAULT_SETTINGS),
  progress: {},
  invalid: [],
  reading: false,
  passage: null,
  readError: "",
  hidden: false
};
var Store = class {
  constructor() {
    __publicField(this, "subscribe", (listener) => {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    });
    __publicField(this, "getSnapshot", () => this.state);
    this.state = EMPTY;
    this.listeners = /* @__PURE__ */ new Set();
    this.timer = 0;
    this.revision = 0;
    this.writes = Promise.resolve();
    this.outlines = /* @__PURE__ */ new Map();
  }
  emit(next) {
    this.state = next;
    for (const listener of this.listeners) listener();
  }
  patch(partial) {
    this.emit({ ...this.state, ...partial });
  }
  // 选书、翻页与刷新按用户操作顺序提交；读段无需排队，过期结果直接丢弃。
  enqueue(action) {
    const result = this.writes.then(action);
    this.writes = result.catch(() => {
    });
    return result;
  }
  resetReader(change) {
    const wasReading = this.state.reading || this.state.passage || this.state.readError;
    this.revision++;
    this.pending = null;
    const nextBookId = Object.prototype.hasOwnProperty.call(change, "currentBookId") ? change.currentBookId : this.state.currentBookId;
    const shouldRead = Boolean(wasReading && nextBookId);
    this.patch({ ...change, passage: null, reading: shouldRead, readError: "" });
    if (shouldRead) this.read(true);
  }
  load() {
    if (this.loading) return this.loading;
    this.patch({ loading: true, error: "" });
    this.loading = this.enqueue(async () => {
      try {
        const settings = this.state.settings;
        const data = await api.state();
        this.outlines.clear();
        const keepLocal = this.dirty || this.state.settings !== settings;
        this.resetReader({
          ...data,
          settings: keepLocal ? this.state.settings : normalizeSettings(data.settings),
          libraryVersion: this.state.libraryVersion + 1,
          ready: true,
          loading: false,
          error: ""
        });
      } catch (error) {
        this.patch({ loading: false, error: error.message });
      } finally {
        this.loading = null;
      }
      return this.state;
    });
    return this.loading;
  }
  /** 设置：立刻生效，300ms 后落盘一次。 */
  updateSettings(patch) {
    const settings = normalizeSettings({ ...this.state.settings, ...patch });
    this.dirty = true;
    const change = { settings, saveStatus: "saving", saveError: "" };
    if (settings.density !== this.state.settings.density) this.resetReader(change);
    else this.patch(change);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flushSettings(), 300);
    return settings;
  }
  flushSettings(keepalive = false) {
    clearTimeout(this.timer);
    if (!this.dirty) return this.writes;
    const settings = this.state.settings;
    if (this.state.saveError) this.patch({ saveStatus: "saving", saveError: "" });
    return this.enqueue(async () => {
      try {
        await api.settings(settings, keepalive ? { keepalive: true } : void 0);
        if (this.state.settings === settings) {
          this.dirty = false;
          this.patch({ saveStatus: "saved", saveError: "" });
        }
      } catch (error) {
        if (this.state.settings === settings) this.patch({ saveStatus: "", saveError: error.message });
      }
    });
  }
  select(bookId2) {
    return this.enqueue(async () => {
      const { currentBookId, books } = await api.select(bookId2);
      this.resetReader({ currentBookId, books, error: "" });
    });
  }
  remove(id) {
    return this.enqueue(async () => {
      const { currentBookId, books } = await api.remove(id);
      const progress = { ...this.state.progress };
      delete progress[id];
      this.outlines.clear();
      this.resetReader({ books, currentBookId, progress });
    });
  }
  async importFile(file) {
    if (file.size > 12 * 1024 * 1024) throw new Error(t("library.tooLarge"));
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = "";
    const chunk = 32768;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return this.enqueue(async () => {
      const data = await api.importBook({ name: file.name, encoding: "base64", data: btoa(binary) });
      this.patch({ books: data.books, currentBookId: data.currentBookId || data.book.id });
      return data.book;
    });
  }
  async refresh() {
    return this.load();
  }
  async restore(backup) {
    const result = await this.enqueue(() => api.restore(backup));
    await this.load();
    return result;
  }
  read(force = false) {
    const { currentBookId: bookId2, settings: { density }, passage } = this.state;
    if (!bookId2) return Promise.resolve(null);
    if (this.pending) return this.pending;
    if (!force && this.state.reading) return this.writes.then(() => this.state.passage);
    if (passage && !this.state.readError) return Promise.resolve(passage);
    const revision = ++this.revision;
    this.pending = api.passage({ bookId: bookId2, density }).then((result) => {
      if (revision !== this.revision) return null;
      this.patch({ passage: result, reading: false });
      return result;
    }).catch((error) => {
      if (revision === this.revision) this.patch({ readError: error.message, reading: false });
      return null;
    }).finally(() => {
      if (revision === this.revision) this.pending = null;
    });
    if (!this.state.reading || this.state.readError) this.patch({ reading: true, readError: "" });
    return this.pending;
  }
  outline(refresh = false) {
    const { currentBookId: id, settings: { density } } = this.state;
    if (!id) return Promise.resolve([]);
    const key = `${id}|${density}`;
    if (refresh) this.outlines.delete(key);
    if (!this.outlines.has(key)) {
      const request2 = api.outline(id, density).then((items) => {
        if (!Array.isArray(items) || items.some((item, i) => typeof item?.title !== "string" || !Number.isSafeInteger(item.index) || item.index < 0 || i > 0 && item.index <= items[i - 1].index)) throw new Error(t("library.toc.fail"));
        return items;
      }).catch((error) => {
        if (this.outlines.get(key) === request2) this.outlines.delete(key);
        throw error;
      });
      if (this.outlines.size >= 3) this.outlines.delete(this.outlines.keys().next().value);
      this.outlines.set(key, request2);
    }
    return this.outlines.get(key);
  }
  step(delta) {
    const p = this.state.passage;
    if (!p || p.index + delta < 0 || p.index + delta >= p.total) return Promise.resolve(null);
    return this.jump(p.index + delta);
  }
  jump(index) {
    const { currentBookId: bookId2, reading } = this.state;
    if (!bookId2 || reading || !Number.isInteger(index)) return Promise.resolve(null);
    return this.goto(bookId2, index);
  }
  /**
   * 设置页切章：可跨书、也可在正文正在加载时调用。
   * 先让旧的读段请求失效，再把切书与定位合并成一次宿主推进，避免中间态卡住。
   */
  goto(bookId2, index) {
    const { settings: { density } } = this.state;
    if (!bookId2 || !Number.isInteger(index) || index < 0) return Promise.resolve(null);
    const revision = ++this.revision;
    this.pending = null;
    this.patch({ reading: true, readError: "", error: "" });
    return this.enqueue(async () => {
      if (revision !== this.revision) return null;
      try {
        const { passage, progress } = await api.advance({ bookId: bookId2, density, index });
        const next = { ...this.state.progress, [bookId2]: progress };
        if (revision !== this.revision) {
          if (this.state.reading && !this.pending) this.patch({ progress: next });
          else this.resetReader({ currentBookId: bookId2, progress: next });
          return null;
        }
        this.patch({ currentBookId: bookId2, passage, progress: next, reading: false, readError: "" });
        return passage;
      } catch (error) {
        if (revision === this.revision) this.patch({ readError: error.message, reading: false });
        return null;
      }
    });
  }
};
var store = new Store();

// src/client/core/useStore.js
var import_react = require("react");
var import_react2 = require("react");
function useStore() {
  return (0, import_react2.useSyncExternalStore)(store.subscribe, store.getSnapshot, store.getSnapshot);
}

// src/client/core/style.js
var import_react3 = require("react");

// src/client/styles/tokens.css
var tokens_default = "/* 只吃宿主主题变量，亮/暗色与字体栈跟着 DSH 走 */\n.nr-console,\n.nr-panel,\n.nr-block {\n  --nr-font-ui: var(\n    --dsw-font-family,\n    -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC',\n    'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif\n  );\n  --nr-font-code: var(\n    --ds-font-family-code,\n    'SF Mono', 'JetBrains Mono', 'Fira Code', Consolas,\n    'Liberation Mono', Menlo, Courier, 'PingFang SC', 'Microsoft YaHei', monospace\n  );\n  --nr-ink: var(--dsw-alias-label-primary, #1b1d21);\n  --nr-ink-2: var(--dsw-alias-label-secondary, #6b7280);\n  --nr-bg: var(--dsw-alias-bg-layer-1, #ffffff);\n  --nr-bg-2: var(--dsw-alias-bg-layer-2, #f5f6f8);\n  --nr-bg-base: var(--dsw-alias-bg-base, #ffffff);\n  --nr-line: var(--dsw-alias-border-l1, #e6e8ec);\n  --nr-line-2: var(--dsw-alias-border-l2, #d5d9e0);\n  --nr-accent: var(--dsw-alias-brand-primary, #2f6fed);\n  --nr-ok: var(--dsw-alias-state-success-primary, #12805c);\n  --nr-warn: var(--dsw-alias-state-warn-primary, #b45309);\n  --nr-err: var(--dsw-alias-state-error-primary, #d92d20);\n  --nr-ease: cubic-bezier(0.22, 1, 0.36, 1);\n  --nr-spring: cubic-bezier(0.34, 1.42, 0.64, 1);\n  --nr-r: 14px;\n  --nr-fs: 14px;\n  --nr-lh: 1.85;\n  --nr-ls: 0.01em;\n  --nr-text-ink: var(--nr-ink);\n\n  color: var(--nr-ink);\n  font-family: var(--nr-font-ui);\n  font-size: 13.5px;\n  line-height: 1.55;\n  -webkit-font-smoothing: antialiased;\n}\n\n/* 墨色深浅：保持亮/暗主题均高于 WCAG AA 对比度 */\n.nr-block[data-ink='standard'],\n.nr-preview-card[data-ink='standard'] {\n  --nr-text-ink: var(--nr-ink);\n}\n.nr-block[data-ink='soft'],\n.nr-preview-card[data-ink='soft'] {\n  --nr-text-ink: color-mix(in srgb, var(--nr-ink) 88%, var(--nr-bg));\n}\n.nr-block[data-ink='muted'],\n.nr-preview-card[data-ink='muted'] {\n  --nr-text-ink: color-mix(in srgb, var(--nr-ink) 74%, var(--nr-bg));\n}\n\n.nr-console *,\n.nr-panel *,\n.nr-block * {\n  box-sizing: border-box;\n}\n\n.nr-console button,\n.nr-panel button,\n.nr-block button {\n  font-family: inherit;\n}\n\n.nr-console :focus-visible,\n.nr-panel :focus-visible,\n.nr-block :focus-visible,\n.nr-pill:focus-visible {\n  outline: 2px solid var(--nr-accent);\n  outline-offset: 2px;\n}\n\n.nr-num {\n  font-variant-numeric: tabular-nums;\n  font-feature-settings: 'tnum';\n}\n";

// src/client/styles/console.css
var console_default = "/* 设置页：细线卡片 + 弹性控件，对齐 DSH 自带的插件设置语言 */\n\n.nr-console {\n  container: reader / inline-size;\n  box-sizing: border-box;\n  width: 100%;\n  min-width: 0;\n  max-width: 664px;\n  margin: 0 auto;\n  padding: 2px 2px 12px;\n}\n.nr-console svg { flex: none; }\n.nr-console select, .nr-console input { font: inherit; color: inherit; min-width: 0; }\n.nr-console select { cursor: pointer; }\n.nr-console option { background: var(--nr-bg); color: var(--nr-ink); }\n.nr-console button:disabled, .nr-console select:disabled { cursor: default; }\n\n/* 当前在读 */\n.nr-now {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr);\n  gap: 6px;\n  padding: 11px 15px 13px;\n  margin-bottom: 7px;\n  border: 1px solid color-mix(in srgb, var(--nr-accent) 12%, var(--nr-line));\n  border-radius: var(--nr-r);\n  background: color-mix(in srgb, var(--nr-accent) 4%, var(--nr-bg));\n}\n.nr-now-top, .nr-now-bottom, .nr-pick, .nr-nav, .nr-now-chapter {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n}\n.nr-now-top, .nr-now-bottom { justify-content: space-between; }\n.nr-pick {\n  position: relative;\n  color: var(--nr-accent);\n  cursor: pointer;\n  border-radius: 6px;\n  padding-right: 6px;\n}\n.nr-pick > b {\n  min-width: 0;\n  color: var(--nr-ink);\n  font-size: 16px;\n  line-height: 1.45;\n  font-weight: 650;\n  padding: 3px 0;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n/* 换书文字与标题使用同一个原生选择框的点击区域。 */\n.nr-console .nr-pick select {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  opacity: 0;\n}\n.nr-pick:focus-within { outline: 2px solid var(--nr-accent); outline-offset: 2px; }\n.nr-pick > span {\n  display: flex;\n  align-items: center;\n  gap: 2px;\n  font-size: 12px;\n  font-weight: 500;\n  white-space: nowrap;\n}\n.nr-pick:hover { background: color-mix(in srgb, var(--nr-accent) 7%, transparent); }\n.nr-now-chapter {\n  background: none;\n  border: 0;\n  padding: 4px 0;\n  font-size: 13px;\n  cursor: pointer;\n  color: var(--nr-ink-2);\n}\n.nr-now-chapter:hover { color: var(--nr-accent); }\n.nr-now-chapter span, .nr-toc-title, .nr-status, .nr-book-title, .nr-book-progress-text {\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.nr-now-meta {\n  font-size: 16px;\n  font-weight: 600;\n  white-space: nowrap;\n}\n.nr-nav { flex: none; gap: 6px; }\n.nr-nav .nr-btn { padding: 4px 8px; gap: 3px; }\n\n/* 进度条：类名避开阅读块的抬头条 */\n.nr-meter {\n  height: 4px;\n  margin-top: 3px;\n  border-radius: 3px;\n  background: color-mix(in srgb, var(--nr-ink) 10%, transparent);\n  overflow: hidden;\n}\n.nr-meter > i {\n  display: block;\n  height: 100%;\n  border-radius: 3px;\n  background: var(--nr-accent);\n  transition: width 0.45s var(--nr-ease);\n}\n\n/* 长设置页在底部操作时，状态和重试按钮也留在视口里。 */\n.nr-feedback {\n  position: sticky;\n  top: 0;\n  z-index: 2;\n  background: var(--nr-bg);\n  margin-bottom: 13px;\n}\n.nr-feedback:empty { display: none; }\n.nr-console [role='tabpanel'] :focus-visible { scroll-margin-block-start: 58px; }\n.nr-feedback:has(.nr-alert) + [role='tabpanel'] :focus-visible { scroll-margin-block-start: 125px; }\n\n/* 指示条由选中项自身定位，侧栏缩放和语言切换时无需重新测量。 */\n.nr-tab-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  border-bottom: 1px solid var(--nr-line);\n}\n.nr-status { color: var(--nr-ink-2); font-size: 12px; }\n.nr-tabs { display: flex; align-items: stretch; gap: 3px; }\n.nr-tab {\n  position: relative;\n  appearance: none;\n  border: 0;\n  background: none;\n  padding: 10px 13px;\n  min-height: 42px;\n  font-size: 14px;\n  font-weight: 500;\n  color: var(--nr-ink-2);\n  cursor: pointer;\n  border-radius: 9px 9px 0 0;\n  transition: color 0.18s var(--nr-ease), background 0.18s var(--nr-ease);\n}\n.nr-tab:hover {\n  color: var(--nr-ink);\n  background: color-mix(in srgb, var(--nr-ink) 4%, transparent);\n}\n.nr-tab[aria-selected='true'] {\n  color: var(--nr-ink);\n  font-weight: 600;\n}\n.nr-tab[aria-selected='true']::after {\n  content: '';\n  position: absolute;\n  bottom: -1px;\n  inset-inline: 10px;\n  height: 2px;\n  border-radius: 2px;\n  background: var(--nr-accent);\n}\n\n/* 页签切换 */\n.nr-pane {\n  animation: nr-pane-in 0.18s var(--nr-ease);\n}\n@keyframes nr-pane-in {\n  from {\n    opacity: 0;\n    transform: translateY(4px);\n  }\n  to {\n    opacity: 1;\n    transform: none;\n  }\n}\n\n/* 卡片与设置行 */\n.nr-card {\n  border: 1px solid var(--nr-line);\n  border-radius: var(--nr-r);\n  background: var(--nr-bg);\n  overflow: hidden;\n}\n.nr-card + .nr-card {\n  margin-top: 12px;\n}\n.nr-row {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 12px 15px;\n}\n.nr-row + .nr-row {\n  border-top: 1px solid var(--nr-line);\n}\n.nr-row-main {\n  flex: 1;\n  min-width: 0;\n  overflow-wrap: anywhere;\n}\n.nr-row-title {\n  font-size: 13.5px;\n  font-weight: 600;\n  letter-spacing: -0.005em;\n}\n.nr-row-desc {\n  margin-top: 2px;\n  font-size: 12px;\n  line-height: 1.5;\n  color: var(--nr-ink-2);\n}\n.nr-row-side {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  max-width: 100%;\n}\n.nr-section-label {\n  padding: 11px 15px 0;\n  margin: 0;\n  font-size: 12px;\n  font-weight: 600;\n  color: var(--nr-ink-2);\n}\n.nr-fonts { justify-content: space-between; flex-wrap: wrap; }\n.nr-row:has(.nr-stepper) > .nr-row-side { width: min(62%, 290px); }\n.nr-row:has(.nr-range) input { margin: 0; cursor: pointer; }\n\n/* 弹性开关 */\n.nr-switch {\n  position: relative;\n  width: 38px;\n  height: 22px;\n  flex: none;\n  padding: 0;\n  border: 1px solid var(--nr-line-2);\n  border-radius: 999px;\n  background: var(--nr-bg-2);\n  cursor: pointer;\n  transition: background 0.24s var(--nr-ease), border-color 0.24s var(--nr-ease);\n}\n.nr-switch::after {\n  content: '';\n  position: absolute;\n  top: 2px;\n  left: 2px;\n  width: 16px;\n  height: 16px;\n  border-radius: 999px;\n  background: var(--nr-ink-2);\n  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.26);\n  transition: transform 0.26s var(--nr-spring);\n}\n.nr-switch[data-on='true'] {\n  background: var(--nr-ink);\n  border-color: transparent;\n}\n.nr-switch[data-on='true']::after {\n  background: var(--nr-bg);\n  transform: translateX(16px);\n}\n\n/* 分段控件 */\n.nr-seg {\n  display: inline-flex;\n  gap: 2px;\n  padding: 2px;\n  border: 1px solid var(--nr-line);\n  border-radius: 10px;\n  background: var(--nr-bg-2);\n}\n.nr-seg button {\n  appearance: none;\n  border: 0;\n  background: none;\n  min-height: 28px;\n  padding: 4px 10px;\n  border-radius: 8px;\n  font-size: 12.5px;\n  color: var(--nr-ink-2);\n  cursor: pointer;\n  white-space: nowrap;\n  transition: color 0.16s var(--nr-ease), background 0.16s var(--nr-ease);\n}\n.nr-seg button:hover {\n  color: var(--nr-ink);\n}\n.nr-seg button[data-on='true'] {\n  background: var(--nr-bg);\n  color: var(--nr-ink);\n  font-weight: 600;\n  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.1);\n}\n\n/* 按钮 */\n.nr-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  min-height: 32px;\n  gap: 5px;\n  appearance: none;\n  padding: 5px 11px;\n  border: 1px solid var(--nr-line-2);\n  border-radius: 9px;\n  background: var(--nr-bg);\n  color: var(--nr-ink);\n  font-size: 12.5px;\n  font-weight: 500;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background 0.16s var(--nr-ease), border-color 0.16s var(--nr-ease),\n    transform 0.12s var(--nr-ease), color 0.16s var(--nr-ease);\n}\n.nr-btn:where(:hover:not(:disabled)) {\n  background: var(--nr-bg-2);\n}\n.nr-btn:active:not(:disabled) {\n  transform: scale(0.97);\n}\n.nr-btn[data-tone='primary'] {\n  background: var(--nr-ink);\n  border-color: transparent;\n  color: var(--nr-bg);\n}\n.nr-btn[data-tone='primary']:hover:not(:disabled) {\n  background: color-mix(in srgb, var(--nr-ink) 90%, var(--nr-bg));\n}\n.nr-btn[data-tone='ghost'] {\n  border-color: transparent;\n  background: transparent;\n  color: var(--nr-ink-2);\n}\n.nr-btn[data-tone='ghost']:hover:not(:disabled) {\n  background: var(--nr-bg-2);\n  color: var(--nr-ink);\n}\n.nr-btn[data-tone='danger'] {\n  color: var(--nr-err);\n  border-color: color-mix(in srgb, var(--nr-err) 34%, transparent);\n}\n.nr-btn[data-tone='danger']:hover:not(:disabled) {\n  background: color-mix(in srgb, var(--nr-err) 8%, transparent);\n}\n.nr-btn[disabled] {\n  color: var(--nr-ink-2);\n  background: var(--nr-bg-2);\n  border-color: var(--nr-line);\n  opacity: 0.75;\n  cursor: default;\n}\n.nr-btn[data-tone='ghost'][disabled] { background: none; border-color: transparent; opacity: 0.45; }\n\n/* 键帽 */\n.nr-kbd-hint {\n  display: inline-flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 6px;\n}\n.nr-kbd-combo {\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n  color: var(--nr-ink-2);\n  font-size: 11px;\n}\n.nr-kbd {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  min-width: 20px;\n  height: 19px;\n  padding: 0 5px;\n  border: 1px solid var(--nr-line-2);\n  border-bottom-width: 2px;\n  border-radius: 5px;\n  background: var(--nr-bg-2);\n  color: var(--nr-ink);\n  font-family: var(--nr-font-code);\n  font-size: 10.5px;\n  font-weight: 500;\n  line-height: 1;\n}\n\n/* 区域多选与快捷芯片 */\n.nr-grid {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n}\n.nr-grid[data-align='end'] {\n  justify-content: flex-end;\n}\n.nr-chip-btn {\n  appearance: none;\n  padding: 4px 10px;\n  border: 1px solid var(--nr-line);\n  border-radius: 999px;\n  background: transparent;\n  color: var(--nr-ink-2);\n  font-size: 12px;\n  cursor: pointer;\n  transition: border-color 0.16s var(--nr-ease), background 0.16s var(--nr-ease), color 0.16s var(--nr-ease);\n}\n.nr-chip-btn:hover {\n  border-color: var(--nr-line-2);\n  color: var(--nr-ink);\n}\n.nr-chip-btn[data-on='true'] {\n  border-color: color-mix(in srgb, var(--nr-accent) 45%, transparent);\n  background: color-mix(in srgb, var(--nr-accent) 9%, transparent);\n  color: var(--nr-accent);\n  font-weight: 600;\n}\n\n/* 隐蔽页迷你抬头预览 */\n.nr-disguise-preview {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 10px 15px 12px;\n  border-top: 1px solid var(--nr-line);\n  background: color-mix(in srgb, var(--nr-ink) 1.5%, var(--nr-bg));\n}\n.nr-disguise-tag {\n  flex: none;\n  font-size: 11.5px;\n  color: var(--nr-ink-2);\n}\n.nr-disguise-bar {\n  flex: 1;\n  min-width: 0;\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  height: 30px;\n  padding: 0 10px;\n  border: 1px solid var(--nr-line);\n  border-radius: 8px;\n  background: var(--nr-bg);\n  user-select: none;\n}\n.nr-disguise-preview[data-disguise='log'] .nr-disguise-bar {\n  background: color-mix(in srgb, var(--nr-ink) 3%, var(--nr-bg));\n}\n.nr-disguise-preview[data-disguise='bare'] .nr-disguise-bar {\n  border-style: dashed;\n  background: transparent;\n  justify-content: center;\n}\n.nr-disguise-bare {\n  font-size: 11.5px;\n  color: var(--nr-ink-2);\n  opacity: 0.72;\n}\n\n/* 书架与目录共用的搜索框 */\n.nr-shelf-tools, .nr-shelf-actions, .nr-chapter-tools, .nr-search, .nr-library-dir,\n.nr-book-row, .nr-book-main, .nr-book-head, .nr-book-actions, .nr-catalog-head, .nr-pages, .nr-confirm {\n  display: flex;\n  align-items: center;\n  min-width: 0;\n  gap: 8px;\n}\n.nr-shelf-tools, .nr-chapter-tools { margin-bottom: 11px; }\n.nr-search {\n  flex: 1;\n  height: 35px;\n  padding: 0 10px;\n  background: var(--nr-bg);\n  border: 1px solid var(--nr-line-2);\n  border-radius: 10px;\n  color: var(--nr-ink-2);\n}\n.nr-search:focus-within {\n  border-color: var(--nr-accent);\n  box-shadow: 0 0 0 3px color-mix(in srgb, var(--nr-accent) 13%, transparent);\n}\n.nr-console .nr-search input {\n  color: var(--nr-ink);\n  font-size: 13px;\n  outline: 0;\n  padding: 0;\n  border: 0;\n  width: 100%;\n  background: transparent;\n}\n.nr-search input::placeholder { color: var(--nr-ink-2); }\n\n/* 书架：书目和常用动作在同一行，管理区按需展开。 */\n.nr-library { position: relative; min-height: 185px; }\n.nr-shelf-tools { flex-wrap: wrap; justify-content: space-between; gap: 9px 14px; }\n.nr-shelf-tools .nr-seg {\n  padding: 0;\n  border: 0;\n  gap: 1px;\n  background: transparent;\n}\n.nr-shelf-tools .nr-seg button { min-height: 32px; padding-inline: 9px; }\n.nr-shelf-tools .nr-seg button:hover { background: color-mix(in srgb, var(--nr-ink) 4%, transparent); }\n.nr-shelf-tools .nr-seg button[data-on='true'] {\n  background: color-mix(in srgb, var(--nr-ink) 9%, transparent);\n  box-shadow: none;\n}\n.nr-shelf-actions { justify-content: flex-end; gap: 4px; }\n.nr-shelf-actions:has(.nr-search) { flex: 1 1 322px; }\n.nr-shelf-actions .nr-search { height: 32px; gap: 6px; margin-right: 3px; }\n.nr-shelf-actions .nr-btn[data-tone='ghost'] { padding-inline: 7px; }\n.nr-shelf-actions .nr-btn[aria-expanded='true'] { color: var(--nr-ink); background: var(--nr-bg); }\n.nr-shelf-actions .nr-btn[data-tone='primary'] { gap: 3px; margin-left: 3px; padding-inline: 9px 11px; }\n.nr-shelf-management { margin-top: 12px; }\n.nr-library-dir {\n  flex-wrap: wrap;\n  padding: 5px 3px 13px;\n  font-size: 12px;\n  color: var(--nr-ink-2);\n}\n.nr-library-dir bdi {\n  user-select: all;\n  flex: 1 1 225px;\n  overflow-wrap: anywhere;\n  font-family: var(--nr-font-code);\n  font-size: 12px;\n  line-height: 1.5;\n}\n.nr-restore {\n  display: grid;\n  gap: 5px;\n  border-top: 1px solid var(--nr-line);\n  background: var(--nr-bg-2);\n  padding: 11px 15px;\n  font-size: 12.5px;\n  overflow-wrap: anywhere;\n  scroll-margin-block: 60px 12px;\n}\n.nr-restore .nr-grid { margin-top: 5px; }\n.nr-restore:focus-visible { outline-offset: -3px; }\n\n/* 整个书架都能接文件，投放提示不占常规布局，也不截获拖放事件。 */\n.nr-first-book, .nr-drop-overlay {\n  display: grid;\n  place-content: center;\n  justify-items: center;\n  gap: 11px;\n  padding: 22px 12px;\n  border-radius: var(--nr-r);\n  color: var(--nr-ink-2);\n  font-size: 12px;\n  text-align: center;\n}\n.nr-first-book { min-height: 165px; background: color-mix(in srgb, var(--nr-ink) 3%, transparent); }\n.nr-drop-overlay {\n  position: absolute;\n  inset: 0;\n  z-index: 1;\n  pointer-events: none;\n  border: 1px dashed var(--nr-accent);\n  background: color-mix(in srgb, var(--nr-bg) 96%, transparent);\n}\n.nr-drop-overlay strong { color: var(--nr-ink); font-size: 14px; }\n\n/* 书架 */\n.nr-books, .nr-toc {\n  overflow: auto;\n  overscroll-behavior: contain;\n  scrollbar-width: thin;\n  max-height: clamp(190px, 32vh, 340px);\n}\n.nr-book {\n  padding: 13px 15px;\n  transition: background 0.16s var(--nr-ease);\n}\n.nr-book + .nr-book {\n  border-top: 1px solid var(--nr-line);\n}\n.nr-book:hover {\n  background: color-mix(in srgb, var(--nr-ink) 2.5%, transparent);\n}\n.nr-book[data-current='true'] {\n  background: color-mix(in srgb, var(--nr-accent) 3.5%, transparent);\n}\n.nr-book-main {\n  flex: 1;\n  gap: 12px;\n  cursor: pointer;\n  text-align: left;\n  appearance: none;\n  border: 0;\n  background: none;\n  padding: 0;\n  color: inherit;\n  font: inherit;\n}\n.nr-book-cover {\n  position: relative;\n  flex: none;\n  width: 35px;\n  height: 47px;\n  border-radius: 3px 6px 6px 3px;\n  border: 1px solid color-mix(in srgb, currentColor 16%, transparent);\n  background: linear-gradient(125deg, color-mix(in srgb, currentColor 16%, var(--nr-bg)),\n    color-mix(in srgb, currentColor 6%, var(--nr-bg)));\n  color: var(--nr-ink-2);\n  display: flex;\n  justify-content: flex-end;\n  padding: 4px 3px;\n}\n.nr-book-cover::before {\n  content: '';\n  position: absolute;\n  inset: 0 auto 0 4px;\n  border-left: 1px solid currentColor;\n  opacity: 0.32;\n}\n.nr-book[data-current='true'] .nr-book-cover { color: var(--nr-accent); }\n.nr-book[data-current='true'] .nr-book-cover svg { fill: currentColor; }\n.nr-book-info { display: grid; gap: 4px; min-width: 0; grid-template-columns: minmax(0, 1fr); }\n.nr-book-title {\n  font-size: 13.5px;\n  font-weight: 600;\n}\n.nr-book-meta {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n  font-size: 12px;\n  color: var(--nr-ink-2);\n}\n.nr-ext-badge {\n  flex: none;\n  padding: 1px 5px;\n  border: 1px solid var(--nr-line);\n  border-radius: 4px;\n  background: var(--nr-bg-2);\n  color: var(--nr-ink-2);\n  font-family: var(--nr-font-code);\n  font-size: 9.5px;\n  font-weight: 600;\n  line-height: 1.3;\n  letter-spacing: 0.03em;\n}\n.nr-book-meter {\n  display: block;\n  width: 100%;\n  max-width: 200px;\n  height: 2px;\n  margin-top: 2px;\n  border-radius: 2px;\n  background: color-mix(in srgb, var(--nr-ink) 9%, transparent);\n  overflow: hidden;\n}\n.nr-book-meter > i {\n  display: block;\n  height: 100%;\n  border-radius: 2px;\n  background: var(--nr-accent);\n  transition: width 0.35s var(--nr-ease);\n}\n.nr-book-meter[data-done='true'] > i {\n  background: var(--nr-ok);\n}\n.nr-tag {\n  flex: none;\n  padding: 1px 6px;\n  border-radius: 5px;\n  font-size: 11px;\n  font-weight: 550;\n  color: color-mix(in srgb, var(--nr-accent) 78%, var(--nr-ink));\n  background: color-mix(in srgb, var(--nr-accent) 10%, var(--nr-bg));\n}\n.nr-book-actions { flex: none; gap: 6px; }\n.nr-book-actions .nr-btn[data-tone='ghost'], .nr-pages .nr-btn { padding: 5px 7px; }\n.nr-book-actions .nr-btn[data-tone='ghost']:hover:not(:disabled) { color: var(--nr-err); }\n.nr-confirm {\n  flex-wrap: wrap;\n  justify-content: flex-end;\n  margin-top: 10px;\n  padding: 9px 11px;\n  border-left: 3px solid var(--nr-err);\n  border-radius: 0 8px 8px 0;\n  background: color-mix(in srgb, var(--nr-err) 6%, var(--nr-bg));\n  color: var(--nr-err);\n  font-size: 12px;\n}\n.nr-confirm span { flex: 1 1 175px; overflow-wrap: anywhere; }\n\n/* 目录单独滚动，范围和检索始终可见 */\n.nr-chapter-tools .nr-btn { min-height: 35px; }\n.nr-catalog {\n  border: 1px solid var(--nr-line);\n  border-radius: var(--nr-r);\n  background: var(--nr-bg);\n  overflow: hidden;\n}\n.nr-catalog-head {\n  min-height: 40px;\n  padding: 4px 8px 4px 15px;\n  justify-content: space-between;\n  border-bottom: 1px solid var(--nr-line);\n  background: color-mix(in srgb, var(--nr-ink) 2.5%, var(--nr-bg));\n  font-size: 12px;\n  color: var(--nr-ink-2);\n}\n.nr-pages { gap: 2px; }\n.nr-console .nr-pages select {\n  padding: 3px 6px;\n  height: 29px;\n  color: var(--nr-ink);\n  background: var(--nr-bg);\n  border: 1px solid var(--nr-line);\n  border-radius: 7px;\n}\n.nr-toc { position: relative; max-height: clamp(190px, 35vh, 355px); }\n.nr-toc > button {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  width: 100%;\n  min-height: 39px;\n  padding: 7px 14px 7px 10px;\n  border: 0;\n  background: none;\n  color: var(--nr-ink);\n  font-size: 13px;\n  text-align: left;\n  cursor: pointer;\n  transition: background 0.14s var(--nr-ease);\n}\n.nr-toc > button:focus-visible { outline-offset: -3px; }\n.nr-toc > button:hover:not(:disabled) {\n  background: color-mix(in srgb, var(--nr-ink) 4%, transparent);\n}\n.nr-toc > button[aria-current] {\n  background: color-mix(in srgb, var(--nr-accent) 8%, var(--nr-bg));\n  box-shadow: inset 2px 0 0 var(--nr-accent);\n  color: var(--nr-ink);\n  font-weight: 600;\n}\n.nr-toc-title { flex: 1; }\n.nr-toc-idx {\n  display: grid;\n  place-items: center;\n  min-width: 26px;\n  flex: none;\n  font-family: var(--nr-font-code);\n  font-size: 11px;\n  color: var(--nr-ink-2);\n  opacity: 0.72;\n}\n.nr-toc > button[aria-current] .nr-toc-idx {\n  opacity: 1;\n  color: var(--nr-accent);\n}\n.nr-toc-idx svg { color: var(--nr-accent); fill: currentColor; }\n\n/* 排版页：顶部仿真阅读块预览 */\n.nr-preview-wrap {\n  margin-bottom: 10px;\n}\n.nr-preview-head {\n  display: flex;\n  align-items: center;\n  justify-content: flex-end;\n  margin-bottom: 6px;\n}\n.nr-preview-themes {\n  display: inline-flex;\n  align-items: center;\n  gap: 2px;\n  padding: 2px;\n  border: 1px solid var(--nr-line);\n  border-radius: 999px;\n  background: var(--nr-bg-2);\n}\n.nr-theme-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n  appearance: none;\n  border: 0;\n  background: transparent;\n  padding: 3px 9px;\n  border-radius: 999px;\n  font-size: 11.5px;\n  color: var(--nr-ink-2);\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background 0.15s var(--nr-ease), color 0.15s var(--nr-ease);\n}\n.nr-theme-pill:hover {\n  color: var(--nr-ink);\n}\n.nr-theme-pill[data-on='true'] {\n  background: var(--nr-bg);\n  color: var(--nr-ink);\n  font-weight: 600;\n  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.1);\n}\n\n.nr-preview-card {\n  border: 1px solid var(--nr-line);\n  border-radius: 12px;\n  background: var(--nr-bg);\n  color: var(--nr-ink);\n  overflow: hidden;\n  transition: background 0.2s var(--nr-ease), border-color 0.2s var(--nr-ease);\n}\n/* 局部亮/暗预览令牌，不影响全局主题 */\n.nr-preview-card[data-preview-theme='light'] {\n  --nr-bg: #ffffff;\n  --nr-bg-2: #f5f6f8;\n  --nr-ink: #1b1d21;\n  --nr-ink-2: #6b7280;\n  --nr-line: #e6e8ec;\n  --nr-line-2: #d5d9e0;\n  --nr-accent: #2f6fed;\n}\n.nr-preview-card[data-preview-theme='dark'] {\n  --nr-bg: #16181d;\n  --nr-bg-2: #1f2229;\n  --nr-ink: #e8eaed;\n  --nr-ink-2: #9aa0aa;\n  --nr-line: #2a2e37;\n  --nr-line-2: #3a404c;\n  --nr-accent: #6aa1ff;\n}\n.nr-preview-card[data-preview-theme][data-ink='standard'] {\n  --nr-text-ink: var(--nr-ink);\n}\n.nr-preview-card[data-preview-theme][data-ink='soft'] {\n  --nr-text-ink: color-mix(in srgb, var(--nr-ink) 88%, var(--nr-bg));\n}\n.nr-preview-card[data-preview-theme][data-ink='muted'] {\n  --nr-text-ink: color-mix(in srgb, var(--nr-ink) 74%, var(--nr-bg));\n}\n.nr-preview-card[data-disguise='bare'] {\n  border-color: color-mix(in srgb, var(--nr-line) 75%, transparent);\n}\n.nr-preview-bar {\n  position: relative;\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  height: 32px;\n  padding: 0 11px;\n  border-bottom: 1px solid var(--nr-line);\n  background: color-mix(in srgb, var(--nr-ink) 2%, var(--nr-bg));\n  user-select: none;\n}\n.nr-preview-card[data-disguise='log'] .nr-preview-bar {\n  background: color-mix(in srgb, var(--nr-ink) 3%, var(--nr-bg));\n}\n.nr-preview-mark {\n  display: grid;\n  place-items: center;\n  flex: none;\n  color: var(--nr-ink-2);\n  opacity: 0.72;\n}\n.nr-preview-label {\n  display: flex;\n  align-items: baseline;\n  gap: 5px;\n  min-width: 0;\n  font-size: 11.5px;\n  font-weight: 600;\n  color: var(--nr-ink);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.nr-preview-mono {\n  font-family: var(--nr-font-code);\n  font-size: 11px;\n  font-weight: 500;\n  color: var(--nr-ink-2);\n}\n.nr-preview-sep {\n  color: var(--nr-ink-2);\n  opacity: 0.45;\n}\n.nr-preview-chapter {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  font-size: 11px;\n  font-weight: 400;\n  color: var(--nr-ink-2);\n}\n.nr-preview-count {\n  margin-left: auto;\n  flex: none;\n  font-size: 10.5px;\n  color: var(--nr-ink-2);\n  opacity: 0.72;\n}\n.nr-preview-progress {\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: -1px;\n  height: 2px;\n  background: color-mix(in srgb, var(--nr-ink) 5%, transparent);\n  overflow: hidden;\n}\n.nr-preview-progress > i {\n  display: block;\n  height: 100%;\n  background: var(--nr-accent);\n  opacity: 0.72;\n}\n.nr-preview-card[data-disguise='log'] .nr-preview-progress > i {\n  background: var(--nr-ink-2);\n  opacity: 0.28;\n}\n.nr-preview-body {\n  padding: 15px 18px;\n}\n.nr-preview-text {\n  margin: 0;\n  white-space: pre-wrap;\n  word-break: break-word;\n  color: var(--nr-text-ink, var(--nr-ink));\n  text-rendering: optimizeLegibility;\n}\n\n/* 快捷方案条 */\n.nr-preset-strip {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  flex-wrap: wrap;\n  gap: 8px;\n  margin-bottom: 12px;\n}\n.nr-preset-group {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 6px;\n}\n.nr-preset-btn {\n  appearance: none;\n  min-height: 30px;\n  padding: 4px 12px;\n  border: 1px solid var(--nr-line);\n  border-radius: 999px;\n  background: var(--nr-bg);\n  color: var(--nr-ink-2);\n  font-size: 12px;\n  font-weight: 500;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: border-color 0.16s var(--nr-ease), background 0.16s var(--nr-ease), color 0.16s var(--nr-ease);\n}\n.nr-preset-btn:hover {\n  border-color: var(--nr-line-2);\n  color: var(--nr-ink);\n}\n.nr-preset-btn[data-on='true'] {\n  border-color: var(--nr-accent);\n  background: color-mix(in srgb, var(--nr-accent) 9%, var(--nr-bg));\n  color: var(--nr-accent);\n  font-weight: 600;\n}\n.nr-reset-btn {\n  min-height: 30px;\n  padding: 4px 9px;\n  font-size: 12px;\n}\n\n/* 分组字样卡片网格 */\n.nr-font-groups {\n  display: grid;\n  gap: 13px;\n  padding: 10px 15px 15px;\n}\n.nr-font-group {\n  display: grid;\n  gap: 7px;\n  min-width: 0;\n}\n.nr-font-group-title {\n  font-size: 11px;\n  font-weight: 600;\n  color: var(--nr-ink-2);\n  letter-spacing: 0.02em;\n}\n.nr-font-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));\n  gap: 7px;\n  min-width: 0;\n}\n.nr-font-grid[data-group='host'],\n.nr-font-grid[data-group='other'] {\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n}\n.nr-font-grid[data-group='sans'] {\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n}\n.nr-font-grid[data-group='serif'] {\n  grid-template-columns: repeat(5, minmax(0, 1fr));\n}\n.nr-font-card {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 4px;\n  min-width: 0;\n  min-height: 68px;\n  padding: 11px 8px 9px;\n  appearance: none;\n  border: 1px solid var(--nr-line);\n  border-radius: 10px;\n  background: var(--nr-bg);\n  color: var(--nr-ink);\n  cursor: pointer;\n  text-align: center;\n  transition: border-color 0.16s var(--nr-ease), background 0.16s var(--nr-ease), box-shadow 0.16s var(--nr-ease);\n}\n.nr-font-card:hover {\n  border-color: var(--nr-line-2);\n  background: color-mix(in srgb, var(--nr-ink) 2%, var(--nr-bg));\n}\n.nr-font-card[data-on='true'] {\n  border-color: var(--nr-accent);\n  background: color-mix(in srgb, var(--nr-accent) 7%, var(--nr-bg));\n  box-shadow: 0 0 0 1px color-mix(in srgb, var(--nr-accent) 18%, transparent);\n}\n.nr-font-sample {\n  font-size: 19px;\n  line-height: 1.3;\n  font-weight: 500;\n  color: var(--nr-ink);\n  white-space: nowrap;\n}\n.nr-font-name {\n  max-width: 100%;\n  font-family: var(--nr-font-ui);\n  font-size: 11.5px;\n  color: var(--nr-ink-2);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.nr-font-card[data-on='true'] .nr-font-name {\n  color: var(--nr-ink);\n  font-weight: 600;\n}\n.nr-font-check {\n  position: absolute;\n  top: 6px;\n  right: 6px;\n  display: grid;\n  place-items: center;\n  width: 14px;\n  height: 14px;\n  color: var(--nr-accent);\n}\n.nr-font-badge {\n  position: absolute;\n  top: 6px;\n  left: 7px;\n  padding: 1px 5px;\n  border-radius: 4px;\n  background: color-mix(in srgb, var(--nr-accent) 12%, var(--nr-bg));\n  color: var(--nr-accent);\n  font-family: var(--nr-font-ui);\n  font-size: 9.5px;\n  font-weight: 600;\n  line-height: 1.35;\n}\n\n/* 自定义字体展开区 */\n.nr-custom-font {\n  border-top: 1px solid var(--nr-line);\n  background: color-mix(in srgb, var(--nr-ink) 1.5%, var(--nr-bg));\n}\n.nr-font-probe {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  margin: -4px 15px 10px;\n  font-size: 11.5px;\n  color: var(--nr-ink-2);\n}\n.nr-probe-dot {\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: var(--nr-warn);\n}\n.nr-font-probe[data-ok='true'] {\n  color: var(--nr-ok);\n}\n.nr-font-probe[data-ok='true'] .nr-probe-dot {\n  background: var(--nr-ok);\n}\n.nr-font-suggestions {\n  display: grid;\n  gap: 7px;\n  padding: 0 15px 13px;\n}\n.nr-font-sug-label {\n  font-size: 11px;\n  color: var(--nr-ink-2);\n}\n\n/* 滑杆与步进器 */\n.nr-stepper {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  flex: 1;\n  min-width: 0;\n}\n.nr-step-btn {\n  display: grid;\n  place-items: center;\n  flex: none;\n  width: 24px;\n  height: 24px;\n  padding: 0;\n  appearance: none;\n  border: 1px solid var(--nr-line);\n  border-radius: 7px;\n  background: var(--nr-bg);\n  color: var(--nr-ink-2);\n  cursor: pointer;\n  transition: background 0.14s var(--nr-ease), border-color 0.14s var(--nr-ease), color 0.14s var(--nr-ease);\n}\n.nr-step-btn:hover:not(:disabled) {\n  border-color: var(--nr-line-2);\n  background: var(--nr-bg-2);\n  color: var(--nr-ink);\n}\n.nr-step-btn:disabled {\n  opacity: 0.35;\n  cursor: default;\n}\n.nr-range {\n  -webkit-appearance: none;\n  appearance: none;\n  flex: 1;\n  width: 100%;\n  min-width: 56px;\n  height: 4px;\n  border-radius: 999px;\n  background: linear-gradient(\n    to right,\n    var(--nr-accent) 0%,\n    var(--nr-accent) var(--nr-range-p, 50%),\n    color-mix(in srgb, var(--nr-ink) 12%, transparent) var(--nr-range-p, 50%),\n    color-mix(in srgb, var(--nr-ink) 12%, transparent) 100%\n  );\n  outline: none;\n}\n.nr-range::-webkit-slider-thumb {\n  -webkit-appearance: none;\n  appearance: none;\n  width: 14px;\n  height: 14px;\n  border-radius: 50%;\n  border: 2px solid var(--nr-accent);\n  background: var(--nr-bg);\n  box-shadow: 0 1px 3px rgba(16, 24, 40, 0.2);\n  cursor: pointer;\n  transition: transform 0.14s var(--nr-ease), box-shadow 0.14s var(--nr-ease);\n}\n.nr-range::-webkit-slider-thumb:hover {\n  transform: scale(1.12);\n  box-shadow: 0 0 0 4px color-mix(in srgb, var(--nr-accent) 16%, transparent);\n}\n.nr-range::-moz-range-thumb {\n  width: 14px;\n  height: 14px;\n  border-radius: 50%;\n  border: 2px solid var(--nr-accent);\n  background: var(--nr-bg);\n  box-shadow: 0 1px 3px rgba(16, 24, 40, 0.2);\n  cursor: pointer;\n}\n.nr-range:focus-visible::-webkit-slider-thumb {\n  box-shadow: 0 0 0 4px color-mix(in srgb, var(--nr-accent) 26%, transparent);\n}\n.nr-range-val {\n  flex: none;\n  min-width: 48px;\n  text-align: right;\n  font-size: 12px;\n  color: var(--nr-ink-2);\n  font-variant-numeric: tabular-nums;\n  user-select: none;\n  cursor: pointer;\n}\n.nr-range-val[data-modified='true'] {\n  color: var(--nr-ink);\n  font-weight: 500;\n}\n\n/* 空态与提示 */\n.nr-empty {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  flex-wrap: wrap;\n  gap: 10px;\n  padding: 22px 16px;\n  text-align: center;\n  font-size: 12.5px;\n  color: var(--nr-ink-2);\n}\n.nr-alert {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  overflow-wrap: anywhere;\n  white-space: pre-line;\n  margin-top: 6px;\n  padding: 9px 12px;\n  border-radius: 10px;\n  font-size: 12.5px;\n  color: var(--nr-err);\n  background: color-mix(in srgb, var(--nr-err) 8%, transparent);\n}\n.nr-alert span { min-width: 0; max-height: 14vh; overflow: auto; }\n.nr-note {\n  padding: 0 2px;\n  font-size: 11.5px;\n  line-height: 1.6;\n  color: var(--nr-ink-2);\n}\n.nr-note code {\n  font-family: var(--nr-font-code);\n  font-size: 11px;\n  padding: 1px 4px;\n  border-radius: 4px;\n  background: var(--nr-bg-2);\n}\n\n/* 开关行禁用态 */\n.nr-row[data-disabled='true'] {\n  opacity: 0.45;\n  pointer-events: none;\n}\n\n/* 堆叠行（标题在上，控件在下） */\n.nr-row[data-stack='true'] {\n  display: grid;\n  gap: 9px;\n  align-items: stretch;\n}\n.nr-row-side[data-grow='true'] {\n  flex: 1;\n  min-width: 0;\n}\n\n/* 单行输入 */\n.nr-input {\n  width: 168px;\n  padding: 4px 9px;\n  border: 1px solid var(--nr-line-2);\n  border-radius: 8px;\n  background: var(--nr-bg);\n  color: var(--nr-ink);\n  font-family: var(--nr-font-code);\n  font-size: 12px;\n  transition: border-color 0.16s var(--nr-ease), box-shadow 0.16s var(--nr-ease);\n}\n.nr-input:focus {\n  outline: none;\n  border-color: var(--nr-accent);\n  box-shadow: 0 0 0 3px color-mix(in srgb, var(--nr-accent) 16%, transparent);\n}\n\n/* 浮窗宽度和窗口宽度不同，断点以阅读器自身为准。 */\n@container reader (max-width: 535px) {\n  .nr-shelf-tools > .nr-seg { flex: 1 0 100%; max-width: 100%; }\n  .nr-shelf-tools > .nr-seg button { flex: 1; padding-inline: 7px; }\n  .nr-font-grid[data-group='serif'] { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n}\n@container reader (max-width: 460px) {\n  .nr-font-grid[data-group='sans'] { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n}\n@container reader (max-width: 420px) {\n  .nr-tab { padding-inline: 9px; font-size: 13px; }\n  .nr-now, .nr-book, .nr-row { padding: 10px 11px; }\n  .nr-font-groups { padding: 10px 11px 12px; }\n  .nr-font-grid,\n  .nr-font-grid[data-group='serif'] { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .nr-now-bottom, .nr-row:has(.nr-seg, .nr-input, .nr-stepper), .nr-row:has(.nr-btn) { flex-wrap: wrap; }\n  .nr-row:has(.nr-seg, .nr-input, .nr-btn) .nr-row-main { flex-basis: 132px; }\n  .nr-row:has(.nr-stepper) > .nr-row-side { width: 100%; }\n  .nr-grid, .nr-seg { flex-wrap: wrap; }\n  .nr-nav { margin-left: auto; }\n  .nr-now-chapter { max-width: 100%; }\n  .nr-book-row { flex-wrap: wrap; }\n  .nr-book-main { flex-basis: 185px; }\n  .nr-book-actions { margin-left: auto; }\n  .nr-chapter-tools { flex-wrap: wrap; }\n  .nr-chapter-tools .nr-search { flex-basis: 155px; }\n  .nr-chapter-tools .nr-btn { flex: auto; }\n  .nr-pages { max-width: 66%; }\n  .nr-disguise-preview { padding: 10px 11px; }\n}\n@container reader (max-width: 360px) {\n  .nr-tabs { width: 100%; gap: 0; }\n  .nr-tab { flex: 1; padding-inline: 4px; }\n  .nr-tab-row { flex-wrap: wrap; gap: 0; }\n  .nr-status:not(:empty) { padding: 4px 0; }\n  .nr-shelf-actions { flex-wrap: wrap; }\n  .nr-shelf-tools .nr-search, .nr-chapter-tools .nr-search { flex-basis: 100%; }\n  .nr-book-cover { display: none; }\n  .nr-book-main { flex-basis: 100%; }\n  .nr-book-actions .nr-btn { min-height: 36px; }\n  .nr-font-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .nr-input { width: 100%; }\n  .nr-preview-body { padding: 12px 13px; }\n}\n@media (pointer: coarse) {\n  .nr-console :is(.nr-btn, .nr-chip-btn, .nr-seg button, .nr-toc > button, .nr-search, .nr-tab, .nr-preset-btn, select) { min-height: 44px; }\n  .nr-step-btn { width: 34px; height: 34px; }\n  .nr-switch::before { content: ''; position: absolute; inset: -11px -3px; }\n}\n@media (prefers-reduced-motion: reduce) {\n  .nr-console *, .nr-console *::before, .nr-console *::after {\n    animation-duration: 0.01ms !important;\n    transition-duration: 0.01ms !important;\n  }\n}\n";

// src/client/styles/stealth.css
var stealth_default = "/* 翻页只替换可见栏，正文长短不参与外框和操作区的尺寸计算。 */\n\n.nr-block {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n  container-type: inline-size;\n  margin: 8px 0 4px;\n  border: 1px solid var(--nr-line);\n  border-radius: 12px;\n  background: var(--nr-bg);\n  overflow: visible;\n  font-family: var(--nr-font, var(--nr-font-ui));\n  animation: nr-block-in 0.22s var(--nr-ease);\n}\n\n@keyframes nr-block-in {\n  from {\n    opacity: 0;\n  }\n  to {\n    opacity: 1;\n  }\n}\n\n.nr-block[data-hidden='true'] {\n  display: none;\n}\n\n/* 老板键：整页瞬隐，原生内容不动 */\nhtml.nr-boss-hide .nr-block,\nhtml.nr-boss-hide .nr-pill,\nhtml.nr-boss-hide .nr-panel,\nhtml.nr-boss-hide .nr-console {\n  display: none !important;\n}\n\n/* 三种模式复用同一组按钮，无头模式放在正文下方，隐藏时仍占位。 */\n.nr-bar {\n  position: relative;\n  flex: none;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  height: 36px;\n  padding: 0 6px 0 12px;\n  background: color-mix(in srgb, var(--nr-ink) 2%, var(--nr-bg));\n  border-bottom: 1px solid var(--nr-line);\n  border-radius: 11px 11px 0 0;\n  font-family: var(--nr-font-ui);\n  user-select: none;\n}\n\n.nr-block[data-disguise='bare'] {\n  border-color: color-mix(in srgb, var(--nr-line) 70%, transparent);\n}\n.nr-block[data-disguise='bare']:hover {\n  border-color: var(--nr-line);\n}\n.nr-block[data-disguise='bare'] .nr-bar {\n  order: 1;\n  height: 34px;\n  justify-content: flex-end;\n  border: 0;\n  background: transparent;\n  padding: 0 8px 4px;\n  opacity: 0;\n  transition: opacity 0.14s var(--nr-ease);\n}\n.nr-block[data-disguise='bare'] :is(.nr-mark, .nr-label, .nr-count, .nr-bar-progress) {\n  display: none;\n}\n.nr-block[data-disguise='bare']:is(:hover, :focus-visible, :has(:focus-visible)) .nr-bar,\n.nr-block[data-disguise='bare'] .nr-bar:has(.nr-toast[data-show='true']) {\n  opacity: 1;\n}\n\n.nr-mark {\n  flex: none;\n  width: 13px;\n  height: 13px;\n  color: var(--nr-ink-2);\n  opacity: 0.72;\n}\n.nr-mark svg {\n  display: block;\n  width: 13px;\n  height: 13px;\n}\n\n.nr-label {\n  min-width: 0;\n  display: flex;\n  align-items: baseline;\n  gap: 6px;\n  padding: 3px 6px;\n  margin-left: -6px;\n  border-radius: 6px;\n  color: var(--nr-ink);\n  font-size: 12px;\n  font-weight: 600;\n  letter-spacing: 0.005em;\n  white-space: nowrap;\n  overflow: hidden;\n  transition: background 0.14s var(--nr-ease);\n}\n.nr-block[data-disguise='subtle'] .nr-label[data-interactive='true'] {\n  cursor: pointer;\n}\n.nr-block[data-disguise='subtle'] .nr-label[data-interactive='true']:hover {\n  background: color-mix(in srgb, var(--nr-ink) 5%, transparent);\n}\n.nr-label .nr-chapter {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  font-weight: 400;\n  font-size: 11.5px;\n  color: var(--nr-ink-2);\n}\n.nr-label .nr-sep {\n  color: var(--nr-ink-2);\n  opacity: 0.45;\n}\n\n.nr-block[data-disguise='log'] .nr-bar {\n  background: color-mix(in srgb, var(--nr-ink) 3%, var(--nr-bg));\n}\n.nr-block[data-disguise='log'] .nr-mark {\n  opacity: 0.58;\n}\n.nr-block[data-disguise='log'] .nr-label {\n  font-family: var(--nr-font-code);\n  font-size: 11px;\n  font-weight: 500;\n  color: var(--nr-ink-2);\n  letter-spacing: 0;\n  padding-inline: 0;\n  margin-left: 0;\n}\n.nr-block[data-disguise='log'] .nr-chapter {\n  font-family: inherit;\n  font-size: 11px;\n}\n.nr-block[data-disguise='log'] .nr-bar-progress {\n  background: transparent;\n}\n.nr-block[data-disguise='log'] .nr-bar-progress > i {\n  background: var(--nr-ink-2);\n  opacity: 0;\n  transition: width 0.45s var(--nr-ease), opacity 0.2s var(--nr-ease);\n}\n.nr-block[data-disguise='log']:hover .nr-bar-progress > i {\n  opacity: 0.26;\n}\n\n.nr-count {\n  margin-left: auto;\n  flex: none;\n  color: var(--nr-ink-2);\n  opacity: 0.72;\n  font-size: 10.5px;\n  font-variant-numeric: tabular-nums;\n  letter-spacing: 0.02em;\n}\n.nr-page {\n  flex: none;\n  min-width: 34px;\n  padding: 1px 6px;\n  border-radius: 5px;\n  background: color-mix(in srgb, var(--nr-ink) 6%, transparent);\n  color: var(--nr-ink);\n  font-size: 10.5px;\n  font-weight: 500;\n  line-height: 1.5;\n  text-align: center;\n  white-space: nowrap;\n}\n.nr-page:empty {\n  display: none;\n}\n.nr-block[data-disguise='log'] .nr-page {\n  background: color-mix(in srgb, var(--nr-ink) 5%, transparent);\n  color: var(--nr-ink-2);\n  font-family: var(--nr-font-code);\n}\n\n.nr-tools {\n  flex: none;\n  display: flex;\n  align-items: center;\n  gap: 1px;\n}\n.nr-block .nr-tools {\n  gap: 2px;\n}\n.nr-block .nr-ic {\n  width: 30px;\n  height: 28px;\n  touch-action: manipulation;\n  transition: background 0.14s var(--nr-ease), color 0.14s var(--nr-ease);\n}\n.nr-block .nr-ic svg {\n  width: 15px;\n  height: 15px;\n}\n.nr-block .nr-tools-sep {\n  flex: none;\n  width: 1px;\n  height: 14px;\n  margin: 0 4px;\n  background: var(--nr-line-2);\n  opacity: 0.75;\n}\n.nr-block .nr-ic:last-child {\n  width: 26px;\n}\n.nr-block .nr-ic:active {\n  transform: none;\n}\n.nr-block .nr-ic:enabled:active {\n  background: var(--nr-line-2);\n}\n.nr-block .nr-ic:disabled {\n  background: transparent;\n  color: var(--nr-ink-2);\n  opacity: 0.36;\n}\n.nr-block[aria-busy='true'] .nr-ic:disabled {\n  cursor: progress;\n}\n\n@media (hover: none), (pointer: coarse) {\n  .nr-block[data-disguise='bare'] .nr-bar {\n    opacity: 1;\n  }\n  .nr-block .nr-bar {\n    height: 48px;\n  }\n  .nr-block .nr-ic,\n  .nr-block .nr-ic:last-child {\n    width: 44px;\n    height: 44px;\n  }\n}\n\n.nr-ic {\n  appearance: none;\n  display: grid;\n  place-items: center;\n  width: 22px;\n  height: 22px;\n  padding: 0;\n  border: 0;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--nr-ink-2);\n  cursor: pointer;\n  transition: background 0.14s var(--nr-ease), color 0.14s var(--nr-ease),\n    transform 0.12s var(--nr-ease);\n}\n.nr-ic:hover {\n  background: var(--nr-bg-2);\n  color: var(--nr-ink);\n}\n.nr-ic:active {\n  transform: scale(0.92);\n}\n.nr-ic[disabled] {\n  opacity: 0.32;\n  cursor: default;\n}\n.nr-ic svg {\n  width: 13px;\n  height: 13px;\n  display: block;\n}\n\n/* 顶栏底部细进度 */\n.nr-bar-progress {\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: -1px;\n  height: 2px;\n  background: color-mix(in srgb, var(--nr-ink) 5%, transparent);\n  overflow: hidden;\n  border-radius: 2px;\n}\n.nr-bar-progress > i {\n  display: block;\n  height: 100%;\n  background: var(--nr-accent);\n  opacity: 0.72;\n  border-radius: 2px;\n  transition: width 0.45s var(--nr-ease);\n}\n\n/* 一栏是一整页。clip 不会截走会话的滚轮，也不允许焦点把邻页滚进来。 */\n.nr-body {\n  position: relative;\n  flex: none;\n  margin: 15px 18px 16px;\n  font-size: var(--nr-fs, 14px);\n  line-height: var(--nr-lh, 1.85);\n  height: clamp(2lh, calc(var(--nr-rows, 11) * 1lh + 1px), 50svh);\n  overflow: clip;\n  contain: inline-size;\n}\n.nr-block[data-disguise='bare'] .nr-body {\n  margin-bottom: 4px;\n}\n.nr-block .nr-text {\n  height: 100%;\n  column-count: 1;\n  column-gap: 32px;\n  column-fill: auto;\n  orphans: 1;\n  widows: 1;\n  direction: ltr;\n  font: inherit;\n}\n.nr-text {\n  margin: 0;\n  white-space: pre-wrap;\n  word-break: break-word;\n  letter-spacing: var(--nr-ls, 0.01em);\n  color: var(--nr-text-ink, var(--nr-ink));\n  text-rendering: optimizeLegibility;\n}\n.nr-text[data-empty='true'] {\n  display: grid;\n  gap: 8px;\n  color: var(--nr-ink-2);\n  font-family: var(--nr-font-ui);\n  font-size: 12.5px;\n  letter-spacing: 0;\n}\n\n/* 骨架 */\n.nr-skeleton {\n  display: grid;\n  gap: 8px;\n  padding-top: 2px;\n}\n.nr-skeleton span {\n  height: 10px;\n  border-radius: 5px;\n  background: linear-gradient(\n    90deg,\n    var(--nr-bg-2) 0%,\n    color-mix(in srgb, var(--nr-ink) 8%, transparent) 40%,\n    var(--nr-bg-2) 80%\n  );\n  background-size: 220% 100%;\n  animation: nr-shimmer 1.15s linear infinite;\n}\n.nr-skeleton span:nth-child(2) {\n  width: 92%;\n}\n.nr-skeleton span:nth-child(3) {\n  width: 74%;\n}\n@keyframes nr-shimmer {\n  from {\n    background-position: 120% 0;\n  }\n  to {\n    background-position: -120% 0;\n  }\n}\n\n/* 出错时只替换左边的提示，正文和翻页区都不动。 */\n.nr-toast {\n  display: none;\n  min-width: 0;\n  margin-right: auto;\n  overflow: hidden;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n  color: var(--nr-err);\n  font-size: 12px;\n}\n.nr-toast[data-show='true'] {\n  display: block;\n}\n.nr-toast[data-show='true'] ~ :is(.nr-mark, .nr-label, .nr-count) {\n  display: none;\n}\n\n@container (max-width: 360px) {\n  .nr-body {\n    margin: 12px 13px 14px;\n  }\n}\n\n@container (max-width: 300px) {\n  .nr-block .nr-bar {\n    gap: 4px;\n    padding-inline: 6px;\n  }\n  .nr-block .nr-mark,\n  .nr-block .nr-count {\n    display: none;\n  }\n  .nr-block .nr-label {\n    margin-right: auto;\n  }\n}\n";

// src/client/styles/shell.css
var shell_default = "/* 可选的输入框入口与浮层 */\n\n.nr-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  height: 22px;\n  padding: 0 8px;\n  border: 1px solid var(--nr-line);\n  border-radius: 999px;\n  background: transparent;\n  color: var(--nr-ink-2);\n  font-family: var(--nr-font-ui);\n  font-size: 11.5px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: color 0.16s var(--nr-ease), background 0.16s var(--nr-ease),\n    border-color 0.16s var(--nr-ease);\n}\n.nr-pill:hover {\n  color: var(--nr-ink);\n  background: var(--nr-bg-2);\n  border-color: var(--nr-line-2);\n}\n.nr-pill svg {\n  width: 12px;\n  height: 12px;\n  display: block;\n}\n.nr-pill[data-open='true'] {\n  color: var(--nr-ink);\n  border-color: color-mix(in srgb, var(--nr-ink) 20%, transparent);\n}\n\n.nr-panel {\n  position: fixed;\n  z-index: 1000;\n  /* 浮层挂在 overlay 层上，那一层通常是 pointer-events: none */\n  pointer-events: auto;\n  width: min(484px, calc(100vw - 20px));\n  max-height: min(74vh, 660px);\n  display: flex;\n  flex-direction: column;\n  border: 1px solid var(--nr-line-2);\n  border-radius: 16px;\n  background: var(--nr-bg-base);\n  box-shadow: 0 20px 56px rgba(17, 22, 31, 0.24), 0 2px 8px rgba(17, 22, 31, 0.1);\n  overflow: hidden;\n  animation: nr-panel-in 0.22s var(--nr-ease);\n}\n@keyframes nr-panel-in {\n  from {\n    opacity: 0;\n    transform: translateY(6px) scale(0.99);\n  }\n  to {\n    opacity: 1;\n    transform: none;\n  }\n}\n\n.nr-panel-head {\n  position: relative;\n  flex: none;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  height: 40px;\n  padding: 0 8px 0 14px;\n  border-bottom: 1px solid var(--nr-line);\n  background: color-mix(in srgb, var(--nr-ink) 2%, var(--nr-bg-base));\n  cursor: move;\n  user-select: none;\n  touch-action: none;\n}\n.nr-panel-head::before {\n  content: '';\n  position: absolute;\n  left: 50%;\n  top: 6px;\n  transform: translateX(-50%);\n  width: 28px;\n  height: 3px;\n  border-radius: 999px;\n  background: var(--nr-line-2);\n  opacity: 0.7;\n  pointer-events: none;\n}\n.nr-panel-title {\n  font-size: 12.5px;\n  font-weight: 600;\n  letter-spacing: 0.01em;\n}\n.nr-panel-head .nr-tools {\n  margin-left: auto;\n}\n\n.nr-panel-body {\n  flex: 1;\n  min-height: 0;\n  overflow: auto;\n  overscroll-behavior: contain;\n  scrollbar-width: thin;\n  padding: 12px 14px 12px;\n}\n.nr-panel-body .nr-console {\n  padding-bottom: 4px;\n}\n.nr-panel-body .nr-feedback {\n  background: var(--nr-bg-base);\n}\n";

// src/client/styles/reduced-motion.css
var reduced_motion_default = "/* 尊重系统的减少动态效果设置 */\n@media (prefers-reduced-motion: reduce) {\n  .nr-console *,\n  .nr-panel *,\n  .nr-block *,\n  .nr-pill {\n    animation-duration: 0.001ms !important;\n    animation-iteration-count: 1 !important;\n    transition-duration: 0.001ms !important;\n  }\n  .nr-pane {\n    animation: none !important;\n  }\n  .nr-block {\n    animation: none !important;\n  }\n  .nr-skeleton span {\n    animation: none !important;\n  }\n}\n";

// src/client/core/style.js
var STYLE_ID = "novel-reader-style";
var CSS = [tokens_default, console_default, stealth_default, shell_default, reduced_motion_default].join("\n");
var refCount = 0;
function ensureStyle() {
  const existing = document.getElementById(STYLE_ID);
  if (existing) {
    if (existing.textContent !== CSS) existing.textContent = CSS;
    return;
  }
  const el2 = document.createElement("style");
  el2.id = STYLE_ID;
  el2.textContent = CSS;
  document.head.appendChild(el2);
}
function retainStyle() {
  refCount += 1;
  ensureStyle();
}
function releaseStyle() {
  refCount = Math.max(0, refCount - 1);
  if (refCount === 0) document.getElementById(STYLE_ID)?.remove();
}
function useStyle() {
  (0, import_react3.useEffect)(() => {
    retainStyle();
    return () => releaseStyle();
  }, []);
}

// src/client/console/LibraryTab.jsx
var import_react6 = __toESM(require("react"), 1);

// src/client/console/BackupCard.jsx
var import_react5 = __toESM(require("react"), 1);

// src/client/core/backup.js
function bookId(name) {
  let bytes = "";
  for (const byte of new TextEncoder().encode(name)) bytes += String.fromCharCode(byte);
  return btoa(bytes).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}
function previewRestore(backup, state) {
  if (backup?.format !== "novel-reader-backup" || !Array.isArray(backup.books)) {
    throw new Error(t("backup.invalid"));
  }
  const local = new Map(state.books.map((book) => [book.name, book.id]));
  const invalid = new Set(state.invalid?.map((book) => book.name));
  const seen = /* @__PURE__ */ new Set();
  const result = { added: 0, merged: 0, skipped: 0, kept: 0 };
  for (const entry of backup.books) {
    const name = entry?.name;
    if (typeof name !== "string" || name.length > 1024 || /[/\\\0]/.test(name) || seen.has(name) || !BOOK_EXTS.some((ext) => name.toLowerCase().endsWith(ext))) throw new Error(t("backup.invalid"));
    seen.add(name);
    if (!local.has(name)) {
      if (invalid.has(name) || typeof entry.data !== "string" || !entry.data) {
        result.skipped++;
        continue;
      }
      result.added++;
    }
    const id = local.get(name) ?? bookId(name);
    const incoming = backup.progress?.[id];
    if (typeof incoming?.index !== "number" || !Number.isFinite(incoming.index) || incoming.index < 0) continue;
    const saved = state.progress[id];
    if (!saved || Number(incoming.updatedAt || 0) > Number(saved.updatedAt || 0)) result.merged++;
    else result.kept++;
  }
  return result;
}

// src/client/console/ui.jsx
var import_react4 = __toESM(require("react"), 1);
var ICONS = {
  book: "M4 18V5a2 2 0 0 1 2-2h13v14H6a2 2 0 0 0 0 4h13m-2-4v4M9 3v8l2-1.5 2 1.5V3",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6",
  back: "m15 6-6 6 6 6",
  next: "m9 6 6 6-6 6",
  swap: "m7 9 5-5 5 5m-10 6 5 5 5-5",
  target: "M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-8-10v4m0 12v4M2 12h4m12 0h4m-11 0h2",
  add: "M12 5v14M5 12h14",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  refresh: "M20 4v6h-6M4 20v-6h6M4.8 8a8 8 0 0 1 13.3-1.3L20 10M4 14l1.9 3.3A8 8 0 0 0 19.2 16",
  rotate: "M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5",
  folder: "M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z",
  upload: "M12 16V3m-5 5 5-5 5 5M3 14v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4",
  trash: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7",
  list: "M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11",
  mark: "M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z",
  check: "m5 12.5 4.5 4.5L19 7.5",
  sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41",
  moon: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z",
  terminal: "m5 8 4 4-4 4m6 0h8"
};
function Icon({ name, size = 16 }) {
  return /* @__PURE__ */ import_react4.default.createElement(
    "svg",
    {
      "aria-hidden": "true",
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.8",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    },
    /* @__PURE__ */ import_react4.default.createElement("path", { d: ICONS[name] })
  );
}
function SettingInput({ value, label, maxLength, placeholder, list, onChange }) {
  const [draft, setDraft] = (0, import_react4.useState)(null);
  const apply2 = (raw) => {
    if (raw.trim() !== value) onChange(raw);
  };
  return /* @__PURE__ */ import_react4.default.createElement(
    "input",
    {
      className: "nr-input",
      "aria-label": label,
      maxLength,
      placeholder,
      list,
      value: draft ?? value,
      onChange: (event) => {
        setDraft(event.target.value);
        if (!event.nativeEvent.isComposing) apply2(event.target.value);
      },
      onCompositionEnd: (event) => apply2(event.currentTarget.value),
      onBlur: () => setDraft(null),
      onKeyDown: (event) => {
        if (event.key === "Enter" && !event.nativeEvent.isComposing) {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }
    }
  );
}
function Search({ value, label, onChange, onEnter }) {
  return /* @__PURE__ */ import_react4.default.createElement("label", { className: "nr-search" }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: "search" }), /* @__PURE__ */ import_react4.default.createElement(
    "input",
    {
      type: "search",
      "aria-label": label,
      placeholder: label,
      value,
      autoComplete: "off",
      onChange: (event) => onChange(event.target.value),
      onKeyDown: (event) => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Enter") {
          event.preventDefault();
          onEnter?.();
        } else if (event.key === "Escape" && value) {
          event.preventDefault();
          event.stopPropagation();
          onChange("");
        }
      }
    }
  ));
}
function moveChoice(event, options, index, onChange) {
  const count = options.length;
  const next = {
    ArrowLeft: (index + count - 1) % count,
    ArrowRight: (index + 1) % count,
    Home: 0,
    End: count - 1
  }[event.key];
  if (next === void 0 || event.altKey || event.metaKey || event.ctrlKey) return;
  event.preventDefault();
  event.currentTarget.parentElement.children[next].focus();
  onChange(options[next].value);
}
function Switch({ on, onChange, label }) {
  return /* @__PURE__ */ import_react4.default.createElement(
    "button",
    {
      type: "button",
      className: "nr-switch",
      role: "switch",
      "aria-checked": on ? "true" : "false",
      "aria-label": label,
      "data-on": on ? "true" : "false",
      onClick: () => onChange(!on)
    }
  );
}
function Segmented({ value, options, onChange, label }) {
  return /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-seg", role: "radiogroup", "aria-label": label }, options.map((option, index) => /* @__PURE__ */ import_react4.default.createElement(
    "button",
    {
      key: option.value,
      type: "button",
      role: "radio",
      tabIndex: value === option.value ? 0 : -1,
      onKeyDown: (event) => moveChoice(event, options, index, onChange),
      "aria-checked": value === option.value,
      "data-on": value === option.value ? "true" : "false",
      onClick: () => onChange(option.value)
    },
    option.label
  )));
}
function StepperRange({
  value,
  min,
  max,
  step,
  defaultValue,
  label,
  format,
  decreaseLabel,
  increaseLabel,
  onChange
}) {
  const decimals = Math.max(0, (String(step).split(".")[1] || "").length);
  const clamp = (next) => {
    const rounded = Number(next.toFixed(decimals));
    return Math.min(max, Math.max(min, rounded));
  };
  const atMin = value <= min + 1e-6;
  const atMax = value >= max - 1e-6;
  const text = format ? format(value) : String(value);
  const progress = max > min ? (value - min) / (max - min) * 100 : 0;
  return /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-stepper", "data-grow": "true" }, /* @__PURE__ */ import_react4.default.createElement(
    "button",
    {
      type: "button",
      className: "nr-step-btn",
      "aria-label": decreaseLabel ? `${decreaseLabel} ${label}` : label,
      disabled: atMin,
      onClick: () => onChange(clamp(value - step))
    },
    /* @__PURE__ */ import_react4.default.createElement(Icon, { name: "minus", size: 12 })
  ), /* @__PURE__ */ import_react4.default.createElement(
    "input",
    {
      className: "nr-range",
      type: "range",
      min,
      max,
      step,
      value,
      "aria-label": label,
      style: { "--nr-range-p": `${Math.min(100, Math.max(0, progress))}%` },
      onChange: (event) => onChange(clamp(Number(event.target.value)))
    }
  ), /* @__PURE__ */ import_react4.default.createElement(
    "button",
    {
      type: "button",
      className: "nr-step-btn",
      "aria-label": increaseLabel ? `${increaseLabel} ${label}` : label,
      disabled: atMax,
      onClick: () => onChange(clamp(value + step))
    },
    /* @__PURE__ */ import_react4.default.createElement(Icon, { name: "plus", size: 12 })
  ), /* @__PURE__ */ import_react4.default.createElement(
    "span",
    {
      className: "nr-range-val nr-num",
      "data-modified": defaultValue !== void 0 && Math.abs(value - defaultValue) > 1e-6 ? "true" : "false",
      onDoubleClick: () => {
        if (defaultValue !== void 0) onChange(defaultValue);
      }
    },
    text
  ));
}
function Kbd({ children }) {
  return /* @__PURE__ */ import_react4.default.createElement("kbd", { className: "nr-kbd" }, children);
}
function Row({ title, desc, children, disabled }) {
  return /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-row", "data-disabled": disabled ? "true" : "false" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-row-main" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-row-title" }, title), desc ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-row-desc" }, desc) : null), children ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-row-side" }, children) : null);
}
function Card({ children, title }) {
  return /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-card" }, title && /* @__PURE__ */ import_react4.default.createElement("h3", { className: "nr-section-label" }, title), children);
}
function Btn({ children, onClick, tone, disabled, title, label }) {
  return /* @__PURE__ */ import_react4.default.createElement("button", { type: "button", className: "nr-btn", "data-tone": tone, onClick, disabled, "aria-label": label, title }, children);
}
function Tabs({ id, label, value, items, onChange }) {
  return /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-tabs", role: "tablist", "aria-label": label }, items.map((item, index) => /* @__PURE__ */ import_react4.default.createElement(
    "button",
    {
      key: item.value,
      id: `${id}-${item.value}`,
      "aria-controls": `${id}-panel`,
      tabIndex: value === item.value ? 0 : -1,
      onKeyDown: (event) => moveChoice(event, items, index, onChange),
      type: "button",
      role: "tab",
      className: "nr-tab",
      "aria-selected": value === item.value ? "true" : "false",
      onClick: () => onChange(item.value)
    },
    item.label
  )));
}
function Bar({ percent }) {
  return /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-meter" }, /* @__PURE__ */ import_react4.default.createElement("i", { style: { width: `${Math.min(100, Math.max(0, percent))}%` } }));
}

// src/client/console/BackupCard.jsx
function BackupCard({ t: t2, busy, perform, state }) {
  const fileRef = (0, import_react5.useRef)(null);
  const review = (0, import_react5.useRef)(null);
  const [candidate, setCandidate] = (0, import_react5.useState)(null);
  const [receipt, setReceipt] = (0, import_react5.useState)(null);
  const preview = (0, import_react5.useMemo)(() => {
    if (!candidate) return { plan: null, error: "" };
    try {
      return { plan: previewRestore(candidate.data, state), error: "" };
    } catch (cause) {
      return { plan: null, error: cause?.message || t2("backup.invalid") };
    }
  }, [candidate, state, t2]);
  const plan = preview.plan;
  const changes = plan && (plan.added > 0 || plan.merged > 0);
  (0, import_react5.useEffect)(() => {
    if (candidate) review.current?.focus();
  }, [candidate]);
  const exportBackup = () => perform(t2("style.export"), async () => {
    const data = await api.backup(false);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `novel-reader-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
    return t2("style.export.done");
  });
  const inspectFile = (file) => perform(t2("console.loading"), async () => {
    setCandidate(null);
    setReceipt(null);
    if (file.size > 18 * 1024 * 1024) throw new Error(t2("backup.tooLarge"));
    let data;
    try {
      data = JSON.parse(await file.text());
    } catch {
      throw new Error(t2("backup.invalid"));
    }
    previewRestore(data, store.state);
    setCandidate({ name: file.name, data });
  });
  const restore = () => perform(t2("backup.restoring"), async () => {
    const result = await store.restore(candidate.data);
    setCandidate(null);
    setReceipt(result);
    return t2("backup.finished");
  });
  return /* @__PURE__ */ import_react5.default.createElement(Card, null, /* @__PURE__ */ import_react5.default.createElement(Row, { title: t2("style.backup"), desc: t2("style.backup.hint") }, /* @__PURE__ */ import_react5.default.createElement(Btn, { disabled: busy, onClick: exportBackup }, t2("style.export")), /* @__PURE__ */ import_react5.default.createElement(Btn, { disabled: busy, onClick: () => fileRef.current?.click() }, t2("style.restore")), /* @__PURE__ */ import_react5.default.createElement("input", { ref: fileRef, type: "file", accept: ".json,application/json", hidden: true, onChange: (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) inspectFile(file);
  } })), candidate && preview.error && /* @__PURE__ */ import_react5.default.createElement("div", { className: "nr-alert", role: "alert" }, /* @__PURE__ */ import_react5.default.createElement("span", null, preview.error), /* @__PURE__ */ import_react5.default.createElement(Btn, { disabled: busy, onClick: () => setCandidate(null) }, t2("common.close"))), candidate && plan && /* @__PURE__ */ import_react5.default.createElement("div", { ref: review, tabIndex: -1, role: "group", className: "nr-restore", "aria-label": t2("backup.preview") }, /* @__PURE__ */ import_react5.default.createElement("strong", null, t2("backup.preview"), " · ", candidate.name), /* @__PURE__ */ import_react5.default.createElement("div", null, t2("backup.counts", plan)), plan.kept > 0 && /* @__PURE__ */ import_react5.default.createElement("div", null, t2("backup.kept", plan)), plan.skipped > 0 && /* @__PURE__ */ import_react5.default.createElement("div", null, t2("backup.missing")), /* @__PURE__ */ import_react5.default.createElement("div", null, changes ? t2("backup.rule") : t2("backup.unchanged")), /* @__PURE__ */ import_react5.default.createElement("div", { className: "nr-grid", "data-align": "end" }, /* @__PURE__ */ import_react5.default.createElement(Btn, { disabled: busy, onClick: () => setCandidate(null) }, changes ? t2("common.cancel") : t2("common.close")), changes && /* @__PURE__ */ import_react5.default.createElement(Btn, { disabled: busy, tone: "primary", onClick: restore }, t2("backup.confirm")))), receipt && /* @__PURE__ */ import_react5.default.createElement("div", { className: "nr-restore", role: "status" }, /* @__PURE__ */ import_react5.default.createElement("div", null, t2("backup.finished"), " · ", t2("backup.counts", receipt)), receipt.skipped > 0 && /* @__PURE__ */ import_react5.default.createElement("div", null, t2("backup.missing"))));
}

// src/client/console/LibraryTab.jsx
function useBookImport(t2, perform) {
  const inputRef = (0, import_react6.useRef)(null);
  const [version, setVersion] = (0, import_react6.useState)(0);
  const importFiles = (files) => {
    const list = Array.from(files || []);
    if (!list.length) return;
    perform(t2("library.importing"), async () => {
      let last = null;
      let count = 0;
      const errors = [];
      for (const file of list) {
        try {
          last = await store.importFile(file);
          count++;
        } catch (cause) {
          errors.push(`${file.name} · ${cause.message || t2("library.import.fail")}`);
        }
      }
      if (count) setVersion((value) => value + 1);
      if (last?.id && last.id !== store.state.currentBookId) await store.select(last.id);
      const result = t2("library.imported", { count });
      if (errors.length) throw new Error([result, ...errors].join("\n"));
      return result;
    });
  };
  const input = /* @__PURE__ */ import_react6.default.createElement(
    "input",
    {
      ref: inputRef,
      type: "file",
      accept: BOOK_EXTS.join(","),
      multiple: true,
      hidden: true,
      onChange: (event) => {
        importFiles(event.target.files);
        event.target.value = "";
      }
    }
  );
  return { input, version, importFiles, browse: () => inputRef.current?.click() };
}
function LibraryTab({ t: t2, state, names, onPick, busy, perform, importer }) {
  const managementId = (0, import_react6.useId)();
  const [managing, setManaging] = (0, import_react6.useState)(false);
  const [shelf, setShelf] = (0, import_react6.useState)("all");
  const [query, setQuery] = (0, import_react6.useState)("");
  const [over, setOver] = (0, import_react6.useState)(false);
  const [confirmId, setConfirmId] = (0, import_react6.useState)("");
  const books = shelfBooks(state.books, state.progress, shelf, query);
  const empty = !state.books.length;
  (0, import_react6.useEffect)(() => setConfirmId(""), [state.currentBookId]);
  const reset = () => {
    setShelf("all");
    setQuery("");
    setConfirmId("");
  };
  const refresh = () => perform(t2("console.loading"), async () => {
    setConfirmId("");
    const next = await store.refresh();
    if (!next.error) return t2("shelf.refreshed");
  });
  const remove = (id) => perform(t2("library.deleting"), async () => {
    await store.remove(id);
    setConfirmId("");
    return t2("library.deleted");
  });
  return /* @__PURE__ */ import_react6.default.createElement(
    "div",
    {
      className: "nr-pane nr-library",
      onDragOver: (event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        event.stopPropagation();
        event.dataTransfer.dropEffect = busy ? "none" : "copy";
        setOver(!busy);
      },
      onDragLeave: (event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOver(false);
      },
      onDrop: (event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        event.stopPropagation();
        setOver(false);
        if (!busy) importer.importFiles(event.dataTransfer.files);
      }
    },
    over && /* @__PURE__ */ import_react6.default.createElement("div", { className: "nr-drop-overlay", role: "status" }, /* @__PURE__ */ import_react6.default.createElement(Icon, { name: "upload", size: 22 }), /* @__PURE__ */ import_react6.default.createElement("strong", null, t2("shelf.drop")), /* @__PURE__ */ import_react6.default.createElement("span", null, t2("library.import.hint"))),
    /* @__PURE__ */ import_react6.default.createElement("div", { className: "nr-shelf-tools" }, empty ? /* @__PURE__ */ import_react6.default.createElement("span", { className: "nr-note" }, t2("library.empty")) : /* @__PURE__ */ import_react6.default.createElement(
      Segmented,
      {
        value: shelf,
        label: t2("shelf.choose"),
        onChange: (value) => {
          setShelf(value);
          setConfirmId("");
        },
        options: [
          { value: "all", label: t2("shelf.all", { count: state.books.length }) },
          { value: "reading", label: t2("shelf.reading") },
          { value: "unread", label: t2("shelf.unread") },
          { value: "finished", label: t2("shelf.finished") }
        ]
      }
    ), /* @__PURE__ */ import_react6.default.createElement("div", { className: "nr-shelf-actions" }, !empty && /* @__PURE__ */ import_react6.default.createElement(
      Search,
      {
        label: t2("shelf.search"),
        value: query,
        onChange: (value) => {
          setQuery(value);
          setConfirmId("");
        }
      }
    ), /* @__PURE__ */ import_react6.default.createElement(Btn, { tone: "ghost", disabled: busy, label: t2("library.refresh"), title: t2("library.refresh"), onClick: refresh }, /* @__PURE__ */ import_react6.default.createElement(Icon, { name: "refresh" })), /* @__PURE__ */ import_react6.default.createElement(
      "button",
      {
        type: "button",
        className: "nr-btn",
        "data-tone": "ghost",
        title: t2("shelf.manage"),
        "aria-label": managing ? t2("shelf.done") : t2("shelf.manage"),
        "aria-expanded": managing,
        "aria-controls": managing ? managementId : void 0,
        disabled: busy,
        onClick: () => {
          setManaging(!managing);
          setConfirmId("");
        }
      },
      managing ? t2("shelf.done") : t2("shelf.manage.short")
    ), !empty && /* @__PURE__ */ import_react6.default.createElement(
      Btn,
      {
        tone: "primary",
        label: t2("library.import"),
        title: t2("library.import.hint"),
        disabled: busy,
        onClick: importer.browse
      },
      /* @__PURE__ */ import_react6.default.createElement(Icon, { name: "add" }),
      t2("shelf.add")
    ))),
    empty ? /* @__PURE__ */ import_react6.default.createElement("div", { className: "nr-first-book" }, /* @__PURE__ */ import_react6.default.createElement(Icon, { name: "book", size: 30 }), /* @__PURE__ */ import_react6.default.createElement(Btn, { tone: "primary", disabled: busy, onClick: importer.browse }, /* @__PURE__ */ import_react6.default.createElement(Icon, { name: "add" }), t2("library.import")), /* @__PURE__ */ import_react6.default.createElement("span", null, t2("library.import.hint"))) : /* @__PURE__ */ import_react6.default.createElement(Card, null, /* @__PURE__ */ import_react6.default.createElement("div", { className: "nr-books" }, !books.length && /* @__PURE__ */ import_react6.default.createElement("div", { className: "nr-empty" }, query ? t2("shelf.noMatch") : t2("shelf.empty"), /* @__PURE__ */ import_react6.default.createElement(Btn, { onClick: reset }, t2("shelf.reset"))), books.map((book) => {
      const { index, total, percent } = bookProgress(book, state.progress[book.id], state.settings.density);
      const current = book.id === state.currentBookId;
      const title = names.get(book.id);
      const ext = book.ext.replace(/^\./, "").toUpperCase();
      const progress = total ? t2("shelf.progress", { index: index + 1, total, percent }) : `${Math.round(book.bytes / 1024)} KB`;
      const clamped = Math.min(100, Math.max(0, percent || 0));
      return /* @__PURE__ */ import_react6.default.createElement("div", { key: book.id, className: "nr-book", "data-current": current }, /* @__PURE__ */ import_react6.default.createElement("div", { className: "nr-book-row" }, /* @__PURE__ */ import_react6.default.createElement(
        "button",
        {
          type: "button",
          className: "nr-book-main",
          title: book.name,
          disabled: busy,
          "aria-current": current || void 0,
          onClick: () => onPick(book.id, current),
          "aria-label": `${current ? t2("library.toc") : t2("shelf.select")} · ${title} · ${progress}`
        },
        /* @__PURE__ */ import_react6.default.createElement("span", { className: "nr-book-cover", "aria-hidden": "true" }, /* @__PURE__ */ import_react6.default.createElement(Icon, { name: "mark", size: 14 })),
        /* @__PURE__ */ import_react6.default.createElement("span", { className: "nr-book-info" }, /* @__PURE__ */ import_react6.default.createElement("span", { className: "nr-book-head" }, /* @__PURE__ */ import_react6.default.createElement("span", { className: "nr-book-title" }, title), current && /* @__PURE__ */ import_react6.default.createElement("span", { className: "nr-tag" }, t2("shelf.current"))), /* @__PURE__ */ import_react6.default.createElement("span", { className: "nr-book-meta nr-num" }, /* @__PURE__ */ import_react6.default.createElement("span", { className: "nr-ext-badge" }, ext), /* @__PURE__ */ import_react6.default.createElement("span", { className: "nr-book-progress-text" }, progress)), /* @__PURE__ */ import_react6.default.createElement("span", { className: "nr-book-meter", "data-done": clamped >= 100 ? "true" : "false", "aria-hidden": "true" }, /* @__PURE__ */ import_react6.default.createElement("i", { style: { width: `${clamped}%` } })))
      ), /* @__PURE__ */ import_react6.default.createElement("div", { className: "nr-book-actions" }, !current && /* @__PURE__ */ import_react6.default.createElement(
        Btn,
        {
          disabled: busy,
          label: `${t2("shelf.select")} · ${title}`,
          onClick: () => onPick(book.id)
        },
        t2("shelf.select")
      ), /* @__PURE__ */ import_react6.default.createElement(
        Btn,
        {
          disabled: busy,
          label: `${t2("library.toc")} · ${title}`,
          onClick: () => onPick(book.id, true)
        },
        t2("library.toc")
      ), managing && /* @__PURE__ */ import_react6.default.createElement(
        Btn,
        {
          tone: "ghost",
          title: t2("library.delete"),
          label: t2("shelf.remove", { title }),
          disabled: busy,
          onClick: () => setConfirmId(confirmId === book.id ? "" : book.id)
        },
        /* @__PURE__ */ import_react6.default.createElement(Icon, { name: "trash" })
      ))), managing && confirmId === book.id && /* @__PURE__ */ import_react6.default.createElement("div", { className: "nr-confirm", role: "group", "aria-label": t2("library.delete.confirm") }, /* @__PURE__ */ import_react6.default.createElement("span", null, t2("shelf.warning", { name: book.name })), /* @__PURE__ */ import_react6.default.createElement(Btn, { disabled: busy, onClick: () => setConfirmId("") }, t2("common.cancel")), /* @__PURE__ */ import_react6.default.createElement(Btn, { disabled: busy, tone: "danger", onClick: () => remove(book.id) }, t2("library.delete.confirm"))));
    }))),
    state.invalid?.length > 0 && /* @__PURE__ */ import_react6.default.createElement("div", { className: "nr-note" }, /* @__PURE__ */ import_react6.default.createElement("div", null, t2("library.invalid", { count: state.invalid.length })), state.invalid.map((item) => /* @__PURE__ */ import_react6.default.createElement("div", { key: item.name }, item.name, item.error ? ` · ${item.error}` : ""))),
    managing && /* @__PURE__ */ import_react6.default.createElement("section", { id: managementId, className: "nr-shelf-management", "aria-label": t2("shelf.manage") }, state.dir && /* @__PURE__ */ import_react6.default.createElement("div", { className: "nr-library-dir" }, /* @__PURE__ */ import_react6.default.createElement(Icon, { name: "folder" }), /* @__PURE__ */ import_react6.default.createElement("span", null, t2("library.dir")), /* @__PURE__ */ import_react6.default.createElement("bdi", { dir: "ltr" }, state.dir)), /* @__PURE__ */ import_react6.default.createElement(BackupCard, { ...{ t: t2, busy, perform, state } }))
  );
}

// src/client/console/ChapterTab.jsx
var import_react7 = __toESM(require("react"), 1);
function ChapterTab({ t: t2, hasBook, outline, at, busy, locate, onShelf, onJump }) {
  const [query, setQuery] = (0, import_react7.useState)("");
  const [requested, setRequested] = (0, import_react7.useState)(null);
  const list = (0, import_react7.useRef)(null);
  const currentRow = (0, import_react7.useRef)(null);
  const items = outline.items;
  const matches = (0, import_react7.useMemo)(() => filterChapters(items, query), [items, query]);
  const target = resolveChapter(items, query, matches);
  const searching = Boolean(query.trim());
  const { rows, page, count, size } = chapterPage(matches, searching ? 0 : at, requested);
  const ranges = (0, import_react7.useMemo)(() => count > 1 ? Array.from({ length: count }, (_, i) => chapterRange(matches, i * size, size)) : [], [matches, count, size]);
  const search = (text) => {
    setQuery(text);
    setRequested(null);
  };
  const center = () => {
    const box = list.current;
    const row = currentRow.current;
    if (!box) return;
    box.scrollTop = row ? row.offsetTop - (box.clientHeight - row.offsetHeight) / 2 : 0;
  };
  const locateCurrent = () => {
    search("");
    center();
  };
  (0, import_react7.useLayoutEffect)(locateCurrent, [locate]);
  (0, import_react7.useLayoutEffect)(() => {
    if (requested === null && !searching) center();
    else if (list.current) list.current.scrollTop = 0;
  }, [items, page, at, query, requested]);
  if (!hasBook) return /* @__PURE__ */ import_react7.default.createElement("div", { className: "nr-empty" }, t2("now.empty"), /* @__PURE__ */ import_react7.default.createElement(Btn, { onClick: onShelf }, t2("shelf.open")));
  if (outline.loading) return /* @__PURE__ */ import_react7.default.createElement("div", { className: "nr-empty", role: "status" }, t2("library.loading"));
  if (outline.error || !items.length) return /* @__PURE__ */ import_react7.default.createElement("div", { className: "nr-empty", role: "status" }, outline.error || t2("chapter.empty"), /* @__PURE__ */ import_react7.default.createElement(Btn, { disabled: busy, onClick: () => store.refresh() }, t2("common.retry")));
  const jump = () => {
    if (target >= 0 && !busy) onJump(target);
  };
  return /* @__PURE__ */ import_react7.default.createElement("div", { className: "nr-pane" }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "nr-chapter-tools" }, /* @__PURE__ */ import_react7.default.createElement(Search, { label: t2("chapter.search"), value: query, onChange: search, onEnter: jump }), /* @__PURE__ */ import_react7.default.createElement(Btn, { tone: "primary", disabled: busy || target < 0, onClick: jump }, t2("chapter.jump")), /* @__PURE__ */ import_react7.default.createElement(Btn, { disabled: at < 0, onClick: locateCurrent }, /* @__PURE__ */ import_react7.default.createElement(Icon, { name: "target" }), t2("chapter.locate"))), /* @__PURE__ */ import_react7.default.createElement("div", { className: "nr-catalog" }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "nr-catalog-head" }, /* @__PURE__ */ import_react7.default.createElement("span", { className: "nr-num", role: "status" }, searching ? t2("chapter.matches", { count: matches.length }) : t2("chapter.count", { count: items.length })), count > 1 && /* @__PURE__ */ import_react7.default.createElement("div", { className: "nr-pages" }, /* @__PURE__ */ import_react7.default.createElement(
    Btn,
    {
      tone: "ghost",
      label: t2("chapter.group.prev"),
      title: t2("chapter.group.prev"),
      disabled: !page,
      onClick: () => setRequested(page - 1)
    },
    /* @__PURE__ */ import_react7.default.createElement(Icon, { name: "back" })
  ), /* @__PURE__ */ import_react7.default.createElement(
    "select",
    {
      className: "nr-num",
      value: page,
      "aria-label": t2("chapter.group"),
      onChange: (event) => setRequested(Number(event.target.value))
    },
    ranges.map((range, i) => /* @__PURE__ */ import_react7.default.createElement("option", { key: i, value: i }, range ? t2("chapter.range", { numbers: range[0] === range[1] ? range[0] : range.join("–") }) : t2("chapter.group.n", { n: i + 1 })))
  ), /* @__PURE__ */ import_react7.default.createElement(
    Btn,
    {
      tone: "ghost",
      label: t2("chapter.group.next"),
      title: t2("chapter.group.next"),
      disabled: page >= count - 1,
      onClick: () => setRequested(page + 1)
    },
    /* @__PURE__ */ import_react7.default.createElement(Icon, { name: "next" })
  ))), /* @__PURE__ */ import_react7.default.createElement("div", { ref: list, className: "nr-toc" }, !rows.length && /* @__PURE__ */ import_react7.default.createElement("div", { className: "nr-empty" }, t2("chapter.noMatch"), /* @__PURE__ */ import_react7.default.createElement(Btn, { onClick: locateCurrent }, t2("chapter.clear"))), rows.map((item) => {
    const position = chapterAt(items, item.index);
    const active = position === at;
    return /* @__PURE__ */ import_react7.default.createElement(
      "button",
      {
        key: item.index,
        type: "button",
        ref: active ? currentRow : null,
        disabled: busy,
        "aria-current": active ? "location" : void 0,
        onClick: () => onJump(position),
        title: item.title
      },
      /* @__PURE__ */ import_react7.default.createElement("span", { className: "nr-toc-idx nr-num", "aria-hidden": "true" }, active ? /* @__PURE__ */ import_react7.default.createElement(Icon, { name: "mark", size: 14 }) : position + 1),
      /* @__PURE__ */ import_react7.default.createElement("span", { className: "nr-toc-title" }, item.title || t2("passage.untitled")),
      active && /* @__PURE__ */ import_react7.default.createElement("span", { className: "nr-tag" }, t2("chapter.current"))
    );
  }))));
}

// src/client/console/StealthTab.jsx
var import_react8 = __toESM(require("react"), 1);
function StealthTab({ t: t2 }) {
  const { settings } = useStore();
  const set = (patch) => store.updateSettings(patch);
  const setRegion = (region, on) => set({ regions: { ...settings.regions, [region]: on } });
  const isLog = settings.disguise === "log";
  const isBare = settings.disguise === "bare";
  return /* @__PURE__ */ import_react8.default.createElement("div", { className: "nr-pane" }, /* @__PURE__ */ import_react8.default.createElement(Card, { title: t2("stealth.open") }, /* @__PURE__ */ import_react8.default.createElement(Row, { title: t2("stealth.enabled") }, /* @__PURE__ */ import_react8.default.createElement(Switch, { on: settings.enabled, label: t2("stealth.enabled"), onChange: (value) => set({ enabled: value }) })), /* @__PURE__ */ import_react8.default.createElement(Row, { title: t2("stealth.trigger"), desc: settings.trigger === "alt" ? t2("stealth.trigger.hint") : t2("stealth.direct.hint") }, /* @__PURE__ */ import_react8.default.createElement(
    Segmented,
    {
      value: settings.trigger,
      label: t2("stealth.trigger"),
      onChange: (value) => set({ trigger: value }),
      options: [
        { value: "alt", label: t2("stealth.trigger.alt") },
        { value: "direct", label: t2("stealth.trigger.direct") }
      ]
    }
  )), /* @__PURE__ */ import_react8.default.createElement("div", { className: "nr-row", "data-stack": "true" }, /* @__PURE__ */ import_react8.default.createElement("div", { className: "nr-row-title" }, t2("stealth.regions")), /* @__PURE__ */ import_react8.default.createElement("div", { className: "nr-grid" }, REGIONS.map((region) => /* @__PURE__ */ import_react8.default.createElement(
    "button",
    {
      key: region,
      type: "button",
      className: "nr-chip-btn",
      "data-on": settings.regions[region] ? "true" : "false",
      "aria-pressed": settings.regions[region],
      onClick: () => setRegion(region, !settings.regions[region])
    },
    t2(`region.${region}`)
  )))), /* @__PURE__ */ import_react8.default.createElement(Row, { title: t2("stealth.continue"), desc: t2("stealth.continue.hint") }, /* @__PURE__ */ import_react8.default.createElement(
    Switch,
    {
      on: settings.continueOnReopen,
      label: t2("stealth.continue"),
      onChange: (value) => set({ continueOnReopen: value })
    }
  )), /* @__PURE__ */ import_react8.default.createElement(Row, { title: t2("stealth.dock") }, /* @__PURE__ */ import_react8.default.createElement(Switch, { on: settings.showDockPill, label: t2("stealth.dock"), onChange: (value) => set({ showDockPill: value }) }))), /* @__PURE__ */ import_react8.default.createElement(Card, { title: t2("stealth.privacy") }, /* @__PURE__ */ import_react8.default.createElement(Row, { title: t2("stealth.disguise"), desc: t2("stealth.disguise.hint") }, /* @__PURE__ */ import_react8.default.createElement(
    Segmented,
    {
      value: settings.disguise,
      label: t2("stealth.disguise"),
      onChange: (value) => set({ disguise: value }),
      options: [
        { value: "subtle", label: t2("stealth.disguise.subtle") },
        { value: "log", label: t2("stealth.disguise.log") },
        { value: "bare", label: t2("stealth.disguise.bare") }
      ]
    }
  )), isLog ? /* @__PURE__ */ import_react8.default.createElement(Row, { title: t2("stealth.disguiseLabel") }, /* @__PURE__ */ import_react8.default.createElement(
    SettingInput,
    {
      value: settings.disguiseLabel,
      maxLength: 32,
      label: t2("stealth.disguiseLabel"),
      onChange: (disguiseLabel) => set({ disguiseLabel })
    }
  )) : null, /* @__PURE__ */ import_react8.default.createElement("div", { className: "nr-disguise-preview", "data-disguise": settings.disguise, "aria-label": t2("stealth.preview") }, /* @__PURE__ */ import_react8.default.createElement("span", { className: "nr-disguise-tag" }, t2("stealth.preview")), /* @__PURE__ */ import_react8.default.createElement("div", { className: "nr-disguise-bar" }, isBare ? /* @__PURE__ */ import_react8.default.createElement("span", { className: "nr-disguise-bare" }, t2("stealth.disguise.bare")) : /* @__PURE__ */ import_react8.default.createElement(import_react8.default.Fragment, null, /* @__PURE__ */ import_react8.default.createElement("span", { className: "nr-preview-mark", "aria-hidden": "true" }, /* @__PURE__ */ import_react8.default.createElement(Icon, { name: isLog ? "terminal" : "book", size: 12 })), isLog ? /* @__PURE__ */ import_react8.default.createElement("span", { className: "nr-preview-label nr-preview-mono" }, settings.disguiseLabel || "trace.log") : /* @__PURE__ */ import_react8.default.createElement("span", { className: "nr-preview-label" }, /* @__PURE__ */ import_react8.default.createElement("span", null, t2("style.preview.book")), /* @__PURE__ */ import_react8.default.createElement("span", { className: "nr-preview-sep", "aria-hidden": "true" }, "·"), /* @__PURE__ */ import_react8.default.createElement("span", { className: "nr-preview-chapter" }, t2("style.preview.chapter"))), /* @__PURE__ */ import_react8.default.createElement("span", { className: "nr-preview-count nr-num" }, isLog ? "#48/120" : "48/120")))), /* @__PURE__ */ import_react8.default.createElement(
    Row,
    {
      title: t2("stealth.bossKey"),
      desc: /* @__PURE__ */ import_react8.default.createElement("span", { className: "nr-kbd-hint" }, /* @__PURE__ */ import_react8.default.createElement("span", { className: "nr-kbd-combo" }, /* @__PURE__ */ import_react8.default.createElement(Kbd, null, "Option"), /* @__PURE__ */ import_react8.default.createElement("span", { "aria-hidden": "true" }, "+"), /* @__PURE__ */ import_react8.default.createElement(Kbd, null, "H")), /* @__PURE__ */ import_react8.default.createElement("span", null, t2("stealth.bossKey.hint")))
    },
    /* @__PURE__ */ import_react8.default.createElement(Switch, { on: settings.bossKey, label: t2("stealth.bossKey"), onChange: (value) => set({ bossKey: value }) })
  ), /* @__PURE__ */ import_react8.default.createElement(Row, { title: t2("stealth.hideOnBlur") }, /* @__PURE__ */ import_react8.default.createElement(Switch, { on: settings.hideOnBlur, label: t2("stealth.hideOnBlur"), onChange: (value) => set({ hideOnBlur: value }) }))));
}

// src/client/console/StyleTab.jsx
var import_react9 = __toESM(require("react"), 1);

// src/shared/fonts.js
var FONT_STACKS = {
  host: 'var(--dsw-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Helvetica Neue", Helvetica, Arial, sans-serif)',
  "host-code": 'var(--ds-font-family-code, "SF Mono", "JetBrains Mono", "Fira Code", Consolas, "Liberation Mono", Menlo, Courier, "PingFang SC", "Microsoft YaHei", monospace)',
  sans: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif',
  misans: '"MiSans", "HarmonyOS Sans SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
  "noto-sans": '"Noto Sans SC", "Noto Sans CJK SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
  round: '"Tsukushi A Round Gothic", "Tsukushi B Round Gothic", "Hiragino Maru Gothic ProN", "PingFang SC", sans-serif',
  book: 'Charter, Georgia, "Palatino Linotype", Palatino, Baskerville, "Songti SC", "Noto Serif CJK SC", serif',
  serif: '"Songti SC", SimSun, "Noto Serif CJK SC", "Source Han Serif SC", Georgia, serif',
  mincho: '"YuMincho", "Yu Mincho", "Hiragino Mincho ProN", "Songti SC", "Noto Serif CJK SC", serif',
  kai: '"LXGW WenKai", "LXGW WenKai Screen", "Kaiti SC", STKaiti, KaiTi, "Klee", "AR PL UKai CN", serif',
  fangsong: 'STFangsong, FangSong, "FangSong_GB2312", "Songti SC", serif',
  mono: '"JetBrains Mono", ui-monospace, "SF Mono", Menlo, "PingFang SC", monospace'
};
var FONT_GROUPS = [
  { id: "host", items: ["host", "host-code"] },
  { id: "sans", items: ["sans", "misans", "noto-sans", "round"] },
  { id: "serif", items: ["book", "serif", "mincho", "kai", "fangsong"] },
  { id: "other", items: ["mono", "custom"] }
];
var CUSTOM_FONT_SUGGESTIONS = [
  "PingFang SC",
  "MiSans",
  "Noto Sans SC",
  "LXGW WenKai",
  "Songti SC",
  "Kaiti SC",
  "Charter",
  "Klee",
  "JetBrains Mono"
];
function fontStack({ fontFamily, customFont }) {
  if (fontFamily === "custom" && customFont?.trim()) {
    return `${JSON.stringify(customFont.trim())}, ${FONT_STACKS.host}`;
  }
  return FONT_STACKS[fontFamily] || FONT_STACKS.host;
}

// src/shared/typography.js
var CJK = /[\u3400-\u9fff\uf900-\ufaff]/;
var LEADING_SPACE = /^[\t \u00a0\u2003\u3000]+/;
function formatPassageText(text, { textIndent = "indent", startsParagraph } = {}) {
  const raw = String(text ?? "");
  if (!raw) return "";
  const normalized = raw.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n");
  const indentUnit = CJK.test(normalized) ? "　　" : "  ";
  const indentFirst = startsParagraph !== false;
  const lines = normalized.split("\n");
  const out = [];
  let sawContent = false;
  for (let i = 0; i < lines.length; i += 1) {
    const cleaned = lines[i].replace(LEADING_SPACE, "").trimEnd();
    if (!cleaned) {
      out.push("");
      continue;
    }
    const isFirst = !sawContent;
    sawContent = true;
    if (textIndent === "flush") {
      out.push(cleaned);
    } else if (isFirst && !indentFirst) {
      out.push(cleaned);
    } else {
      out.push(indentUnit + cleaned);
    }
  }
  return out.join("\n");
}
var STYLE_PRESETS = [
  {
    id: "dsh",
    patch: {
      fontFamily: "host",
      fontSize: 14,
      lineHeight: 1.85,
      letterSpacing: 0.01,
      textIndent: "indent",
      inkTone: "soft"
    }
  },
  {
    id: "book",
    patch: {
      fontFamily: "book",
      fontSize: 14.5,
      lineHeight: 1.95,
      letterSpacing: 0.02,
      textIndent: "indent",
      inkTone: "soft"
    }
  },
  {
    id: "compact",
    patch: {
      fontFamily: "host-code",
      fontSize: 12.5,
      lineHeight: 1.65,
      letterSpacing: 0,
      textIndent: "flush",
      inkTone: "muted"
    }
  }
];
var DEFAULT_STYLE_PATCH = {
  density: DEFAULT_SETTINGS.density,
  fontFamily: DEFAULT_SETTINGS.fontFamily,
  customFont: "",
  fontSize: DEFAULT_SETTINGS.fontSize,
  lineHeight: DEFAULT_SETTINGS.lineHeight,
  letterSpacing: DEFAULT_SETTINGS.letterSpacing,
  textIndent: DEFAULT_SETTINGS.textIndent,
  inkTone: DEFAULT_SETTINGS.inkTone
};
function matchesPreset(settings, preset) {
  if (!settings || !preset?.patch) return false;
  for (const [key, value] of Object.entries(preset.patch)) {
    const current = settings[key];
    if (typeof value === "number") {
      if (Math.abs(Number(current) - value) > 1e-3) return false;
    } else if (current !== value) {
      return false;
    }
  }
  return true;
}

// src/client/console/StyleTab.jsx
function checkLocalFont(name) {
  const trimmed = String(name || "").trim();
  if (!trimmed || typeof document === "undefined" || !document.fonts?.check) return null;
  try {
    return document.fonts.check(`14px ${JSON.stringify(trimmed)}`);
  } catch {
    return null;
  }
}
function StyleTab({ t: t2 }) {
  const { settings } = useStore();
  const [previewTheme, setPreviewTheme] = (0, import_react9.useState)("auto");
  const listId = (0, import_react9.useId)();
  const set = (patch) => store.updateSettings(patch);
  const previewFont = fontStack(settings);
  const sampleText = (0, import_react9.useMemo)(
    () => formatPassageText(t2("style.preview.sample"), { textIndent: settings.textIndent, startsParagraph: true }),
    [t2, settings.textIndent]
  );
  const customTrimmed = (settings.customFont || "").trim();
  const customMatched = (0, import_react9.useMemo)(() => checkLocalFont(customTrimmed), [customTrimmed]);
  const isLog = settings.disguise === "log";
  const isBare = settings.disguise === "bare";
  return /* @__PURE__ */ import_react9.default.createElement("div", { className: "nr-pane nr-style-pane" }, /* @__PURE__ */ import_react9.default.createElement("div", { className: "nr-preview-wrap" }, /* @__PURE__ */ import_react9.default.createElement("div", { className: "nr-preview-head" }, /* @__PURE__ */ import_react9.default.createElement("div", { className: "nr-preview-themes", role: "radiogroup", "aria-label": t2("style.preview.theme") }, [
    { value: "auto", label: t2("style.preview.auto") },
    { value: "light", label: t2("style.preview.light"), icon: "sun" },
    { value: "dark", label: t2("style.preview.dark"), icon: "moon" }
  ].map((item) => /* @__PURE__ */ import_react9.default.createElement(
    "button",
    {
      key: item.value,
      type: "button",
      role: "radio",
      className: "nr-theme-pill",
      "aria-checked": previewTheme === item.value,
      "data-on": previewTheme === item.value ? "true" : "false",
      onClick: () => setPreviewTheme(item.value)
    },
    item.icon ? /* @__PURE__ */ import_react9.default.createElement(Icon, { name: item.icon, size: 11 }) : null,
    /* @__PURE__ */ import_react9.default.createElement("span", null, item.label)
  )))), /* @__PURE__ */ import_react9.default.createElement(
    "div",
    {
      className: "nr-preview-card",
      "data-disguise": settings.disguise,
      "data-ink": settings.inkTone,
      "data-theme": previewTheme,
      "data-preview-theme": previewTheme
    },
    !isBare && /* @__PURE__ */ import_react9.default.createElement("div", { className: "nr-preview-bar" }, /* @__PURE__ */ import_react9.default.createElement("span", { className: "nr-preview-mark", "aria-hidden": "true" }, /* @__PURE__ */ import_react9.default.createElement(Icon, { name: isLog ? "terminal" : "book", size: 12 })), isLog ? /* @__PURE__ */ import_react9.default.createElement("span", { className: "nr-preview-label nr-preview-mono" }, settings.disguiseLabel || "trace.log") : /* @__PURE__ */ import_react9.default.createElement("span", { className: "nr-preview-label" }, /* @__PURE__ */ import_react9.default.createElement("span", null, t2("style.preview.book")), /* @__PURE__ */ import_react9.default.createElement("span", { className: "nr-preview-sep", "aria-hidden": "true" }, "·"), /* @__PURE__ */ import_react9.default.createElement("span", { className: "nr-preview-chapter" }, t2("style.preview.chapter"))), /* @__PURE__ */ import_react9.default.createElement("span", { className: "nr-preview-count nr-num" }, isLog ? "#48/120" : "48/120"), /* @__PURE__ */ import_react9.default.createElement("span", { className: "nr-preview-progress", "aria-hidden": "true" }, /* @__PURE__ */ import_react9.default.createElement("i", { style: { width: "40%" } }))),
    /* @__PURE__ */ import_react9.default.createElement("div", { className: "nr-preview-body" }, /* @__PURE__ */ import_react9.default.createElement(
      "p",
      {
        className: "nr-preview-text",
        style: {
          fontFamily: previewFont,
          fontSize: `${settings.fontSize}px`,
          lineHeight: settings.lineHeight,
          letterSpacing: `${settings.letterSpacing}em`
        }
      },
      sampleText
    ))
  )), /* @__PURE__ */ import_react9.default.createElement("div", { className: "nr-preset-strip" }, /* @__PURE__ */ import_react9.default.createElement("div", { className: "nr-preset-group", role: "group", "aria-label": t2("style.presets") }, STYLE_PRESETS.map((preset) => {
    const active = matchesPreset(settings, preset);
    return /* @__PURE__ */ import_react9.default.createElement(
      "button",
      {
        key: preset.id,
        type: "button",
        className: "nr-preset-btn",
        "data-on": active ? "true" : "false",
        "aria-pressed": active,
        onClick: () => set(preset.patch)
      },
      t2(`style.preset.${preset.id}`)
    );
  })), /* @__PURE__ */ import_react9.default.createElement(
    "button",
    {
      type: "button",
      className: "nr-btn nr-reset-btn",
      "data-tone": "ghost",
      onClick: () => set(DEFAULT_STYLE_PATCH)
    },
    /* @__PURE__ */ import_react9.default.createElement(Icon, { name: "rotate", size: 13 }),
    /* @__PURE__ */ import_react9.default.createElement("span", null, t2("style.reset"))
  )), /* @__PURE__ */ import_react9.default.createElement(Card, { title: t2("style.fontFamily") }, /* @__PURE__ */ import_react9.default.createElement("div", { className: "nr-font-groups", role: "group", "aria-label": t2("style.fontFamily") }, FONT_GROUPS.map((group) => /* @__PURE__ */ import_react9.default.createElement("div", { key: group.id, className: "nr-font-group" }, /* @__PURE__ */ import_react9.default.createElement("div", { className: "nr-font-group-title" }, t2(`style.fontGroup.${group.id}`)), /* @__PURE__ */ import_react9.default.createElement("div", { className: "nr-font-grid", "data-group": group.id }, group.items.map((value) => {
    const active = settings.fontFamily === value;
    const cardFont = fontStack({ fontFamily: value, customFont: settings.customFont });
    return /* @__PURE__ */ import_react9.default.createElement(
      "button",
      {
        key: value,
        type: "button",
        className: "nr-font-card",
        "data-on": active ? "true" : "false",
        "aria-pressed": active,
        onClick: () => set({ fontFamily: value })
      },
      value === "host" && /* @__PURE__ */ import_react9.default.createElement("span", { className: "nr-font-badge" }, t2("style.recommended")),
      /* @__PURE__ */ import_react9.default.createElement("span", { className: "nr-font-check", "aria-hidden": "true" }, active ? /* @__PURE__ */ import_react9.default.createElement(Icon, { name: "check", size: 12 }) : null),
      /* @__PURE__ */ import_react9.default.createElement("span", { className: "nr-font-sample", style: { fontFamily: cardFont } }, t2("style.fontSample")),
      /* @__PURE__ */ import_react9.default.createElement("span", { className: "nr-font-name" }, t2(`style.fontFamily.${value}`))
    );
  }))))), settings.fontFamily === "custom" ? /* @__PURE__ */ import_react9.default.createElement("div", { className: "nr-custom-font" }, /* @__PURE__ */ import_react9.default.createElement(Row, { title: t2("style.customFont"), desc: t2("style.customFont.hint") }, /* @__PURE__ */ import_react9.default.createElement(
    SettingInput,
    {
      value: settings.customFont,
      maxLength: 80,
      list: listId,
      placeholder: t2("style.customFont.placeholder"),
      label: t2("style.customFont"),
      onChange: (customFont) => set({ customFont })
    }
  ), /* @__PURE__ */ import_react9.default.createElement("datalist", { id: listId }, CUSTOM_FONT_SUGGESTIONS.map((name) => /* @__PURE__ */ import_react9.default.createElement("option", { key: name, value: name })))), customTrimmed && customMatched !== null ? /* @__PURE__ */ import_react9.default.createElement("div", { className: "nr-font-probe", "data-ok": customMatched ? "true" : "false" }, /* @__PURE__ */ import_react9.default.createElement("span", { className: "nr-probe-dot", "aria-hidden": "true" }), /* @__PURE__ */ import_react9.default.createElement("span", null, customMatched ? t2("style.customFont.matched") : t2("style.customFont.missing"))) : null, /* @__PURE__ */ import_react9.default.createElement("div", { className: "nr-font-suggestions", role: "group", "aria-label": t2("style.customFont.suggestions") }, /* @__PURE__ */ import_react9.default.createElement("span", { className: "nr-font-sug-label" }, t2("style.customFont.suggestions")), /* @__PURE__ */ import_react9.default.createElement("div", { className: "nr-grid" }, CUSTOM_FONT_SUGGESTIONS.map((name) => {
    const active = customTrimmed === name;
    return /* @__PURE__ */ import_react9.default.createElement(
      "button",
      {
        key: name,
        type: "button",
        className: "nr-chip-btn",
        "data-on": active ? "true" : "false",
        "aria-pressed": active,
        onClick: () => set({ customFont: name })
      },
      name
    );
  })))) : null), /* @__PURE__ */ import_react9.default.createElement(Card, { title: t2("style.text") }, /* @__PURE__ */ import_react9.default.createElement(Row, { title: t2("style.density") }, /* @__PURE__ */ import_react9.default.createElement(
    Segmented,
    {
      value: settings.density,
      label: t2("style.density"),
      onChange: (value) => set({ density: value }),
      options: [
        { value: "short", label: t2("style.density.short") },
        { value: "medium", label: t2("style.density.medium") },
        { value: "long", label: t2("style.density.long") }
      ]
    }
  )), /* @__PURE__ */ import_react9.default.createElement(Row, { title: t2("style.textIndent") }, /* @__PURE__ */ import_react9.default.createElement(
    Segmented,
    {
      value: settings.textIndent,
      label: t2("style.textIndent"),
      onChange: (value) => set({ textIndent: value }),
      options: [
        { value: "indent", label: t2("style.textIndent.indent") },
        { value: "flush", label: t2("style.textIndent.flush") }
      ]
    }
  )), /* @__PURE__ */ import_react9.default.createElement(Row, { title: t2("style.inkTone") }, /* @__PURE__ */ import_react9.default.createElement(
    Segmented,
    {
      value: settings.inkTone,
      label: t2("style.inkTone"),
      onChange: (value) => set({ inkTone: value }),
      options: [
        { value: "standard", label: t2("style.inkTone.standard") },
        { value: "soft", label: t2("style.inkTone.soft") },
        { value: "muted", label: t2("style.inkTone.muted") }
      ]
    }
  )), /* @__PURE__ */ import_react9.default.createElement(Row, { title: t2("style.fontSize") }, /* @__PURE__ */ import_react9.default.createElement(
    StepperRange,
    {
      value: settings.fontSize,
      min: 11,
      max: 20,
      step: 0.5,
      defaultValue: DEFAULT_SETTINGS.fontSize,
      label: t2("style.fontSize"),
      decreaseLabel: t2("style.decrease"),
      increaseLabel: t2("style.increase"),
      format: (v) => `${v}px`,
      onChange: (fontSize) => set({ fontSize })
    }
  )), /* @__PURE__ */ import_react9.default.createElement(Row, { title: t2("style.lineHeight") }, /* @__PURE__ */ import_react9.default.createElement(
    StepperRange,
    {
      value: settings.lineHeight,
      min: 1.4,
      max: 2.4,
      step: 0.05,
      defaultValue: DEFAULT_SETTINGS.lineHeight,
      label: t2("style.lineHeight"),
      decreaseLabel: t2("style.decrease"),
      increaseLabel: t2("style.increase"),
      format: (v) => v.toFixed(2),
      onChange: (lineHeight) => set({ lineHeight })
    }
  )), /* @__PURE__ */ import_react9.default.createElement(Row, { title: t2("style.letterSpacing") }, /* @__PURE__ */ import_react9.default.createElement(
    StepperRange,
    {
      value: settings.letterSpacing,
      min: 0,
      max: 0.08,
      step: 0.01,
      defaultValue: DEFAULT_SETTINGS.letterSpacing,
      label: t2("style.letterSpacing"),
      decreaseLabel: t2("style.decrease"),
      increaseLabel: t2("style.increase"),
      format: (v) => `${v.toFixed(2)}em`,
      onChange: (letterSpacing) => set({ letterSpacing })
    }
  ))));
}

// src/client/console/ConsoleView.jsx
function useOutline(state) {
  const { currentBookId, settings: { density }, libraryVersion } = state;
  const key = `${currentBookId}|${density}|${libraryVersion}`;
  const [result, setResult] = (0, import_react10.useState)(null);
  (0, import_react10.useEffect)(() => {
    if (!currentBookId) return;
    let active = true;
    store.outline().then((items) => {
      if (active) setResult({ key, items });
    }, (error) => {
      if (active) setResult({ key, items: [], error: error.message });
    });
    return () => {
      active = false;
    };
  }, [currentBookId, key]);
  return result?.key === key ? result : { key, items: [], loading: Boolean(currentBookId) };
}
function NowReading({ t: t2, names, current, now, outline, at, busy, onPick, onImport, onJump, onLocate }) {
  const chapter = outline.items[at];
  const title = chapter ? chapter.title || t2("passage.untitled") : outline.loading ? t2("library.loading") : outline.error ? t2("library.toc.fail") : t2("chapter.empty");
  return /* @__PURE__ */ import_react10.default.createElement("section", { className: "nr-now", "aria-label": t2("now.book") }, /* @__PURE__ */ import_react10.default.createElement("div", { className: "nr-now-top" }, /* @__PURE__ */ import_react10.default.createElement("label", { className: "nr-pick", title: names.get(current.id) }, /* @__PURE__ */ import_react10.default.createElement(Icon, { name: "book", size: 19 }), /* @__PURE__ */ import_react10.default.createElement("b", { "aria-hidden": "true" }, names.get(current.id)), /* @__PURE__ */ import_react10.default.createElement("span", { "aria-hidden": "true" }, /* @__PURE__ */ import_react10.default.createElement(Icon, { name: "swap", size: 15 }), t2("now.change")), /* @__PURE__ */ import_react10.default.createElement(
    "select",
    {
      value: current.id,
      disabled: busy,
      "aria-label": t2("now.switch"),
      onChange: (event) => event.target.value ? onPick(event.target.value) : onImport()
    },
    Array.from(names, ([id, label]) => /* @__PURE__ */ import_react10.default.createElement("option", { key: id, value: id }, label)),
    /* @__PURE__ */ import_react10.default.createElement("option", { value: "" }, "＋ ", t2("library.import"), "…")
  )), /* @__PURE__ */ import_react10.default.createElement("span", { className: "nr-now-meta nr-num", "aria-live": "polite" }, now.percent, "%")), /* @__PURE__ */ import_react10.default.createElement("div", { className: "nr-now-bottom" }, /* @__PURE__ */ import_react10.default.createElement("button", { type: "button", className: "nr-now-chapter", onClick: onLocate, title }, /* @__PURE__ */ import_react10.default.createElement(Icon, { name: "list" }), /* @__PURE__ */ import_react10.default.createElement("span", null, title)), /* @__PURE__ */ import_react10.default.createElement("div", { className: "nr-nav" }, /* @__PURE__ */ import_react10.default.createElement(Btn, { disabled: busy || at < 1, title: outline.items[at - 1]?.title, onClick: () => onJump(at - 1) }, /* @__PURE__ */ import_react10.default.createElement(Icon, { name: "back", size: 14 }), t2("chapter.prev")), /* @__PURE__ */ import_react10.default.createElement(
    Btn,
    {
      disabled: busy || at < 0 || at + 1 >= outline.items.length,
      title: outline.items[at + 1]?.title,
      onClick: () => onJump(at + 1)
    },
    t2("chapter.next"),
    /* @__PURE__ */ import_react10.default.createElement(Icon, { name: "next", size: 14 })
  ))), /* @__PURE__ */ import_react10.default.createElement(Bar, { percent: now.percent }));
}
function ConsoleView({ t: t2 }) {
  useStyle();
  const id = (0, import_react10.useId)();
  const state = useStore();
  const [tab, setTab] = (0, import_react10.useState)("library");
  const [locate, setLocate] = (0, import_react10.useState)(0);
  const [pending, setPending] = (0, import_react10.useState)("");
  const [error, setError] = (0, import_react10.useState)("");
  const [notice, setNotice] = (0, import_react10.useState)("");
  const outline = useOutline(state);
  const names = (0, import_react10.useMemo)(() => {
    const labels = bookChoices(state.books);
    return new Map(state.books.map((book, i) => [book.id, labels[i]]));
  }, [state.books]);
  const current = state.books.find((book) => book.id === state.currentBookId);
  const now = current && bookProgress(current, state.progress[current.id], state.settings.density);
  const at = current ? chapterAt(outline.items, now.index) : -1;
  const busy = Boolean(pending) || state.loading;
  (0, import_react10.useEffect)(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2600);
    return () => clearTimeout(timer);
  }, [notice]);
  const perform = async (label, action) => {
    if (busy) return false;
    setPending(label);
    setError("");
    setNotice("");
    try {
      const message = await action();
      if (message) setNotice(message);
      return true;
    } catch (cause) {
      setError(cause.message || t2("style.fail"));
      return false;
    } finally {
      setPending("");
    }
  };
  const importer = useBookImport(t2, perform);
  const openChapters = () => {
    setTab("chapters");
    setLocate((value) => value + 1);
  };
  const pick = async (bookId2, open2 = false) => {
    if (bookId2 !== current?.id) {
      const ok = await perform(t2("now.switching"), async () => {
        await store.select(bookId2);
        return t2("now.switched");
      });
      if (!ok) return;
    }
    if (open2) openChapters();
  };
  const jump = async (position) => {
    const item = outline.items[position];
    if (!item || !current) return;
    const ok = await perform(t2("chapter.jumping"), async () => {
      const passage = await store.goto(current.id, item.index);
      if (!passage) throw new Error(store.state.readError || t2("chapter.failed"));
      return t2("chapter.jumped");
    });
    if (ok) setLocate((value) => value + 1);
  };
  const saved = (tab === "style" || tab === "stealth") && state.saveStatus;
  const status = pending || (saved === "saving" ? t2("settings.saving") : notice || (saved ? t2("settings.saved") : ""));
  return /* @__PURE__ */ import_react10.default.createElement("div", { className: "nr-console" }, !state.ready && !state.error && /* @__PURE__ */ import_react10.default.createElement("div", { className: "nr-empty", role: "status" }, t2("console.loading")), importer.input, current && /* @__PURE__ */ import_react10.default.createElement(
    NowReading,
    {
      ...{ t: t2, names, current, now, outline, at, busy },
      onPick: pick,
      onImport: importer.browse,
      onJump: jump,
      onLocate: openChapters
    }
  ), /* @__PURE__ */ import_react10.default.createElement("div", { className: "nr-feedback" }, state.ready && /* @__PURE__ */ import_react10.default.createElement("div", { className: "nr-tab-row" }, /* @__PURE__ */ import_react10.default.createElement(Tabs, { id, label: t2("settings.title"), value: tab, onChange: setTab, items: [
    { value: "library", label: t2("tab.shelf") },
    { value: "chapters", label: t2("library.toc") },
    { value: "style", label: t2("tab.style") },
    { value: "stealth", label: t2("tab.stealth") }
  ] }), /* @__PURE__ */ import_react10.default.createElement("span", { role: "status", className: "nr-status", title: status }, status)), state.error && /* @__PURE__ */ import_react10.default.createElement("div", { className: "nr-alert", role: "alert" }, /* @__PURE__ */ import_react10.default.createElement("span", null, state.error), /* @__PURE__ */ import_react10.default.createElement(Btn, { onClick: () => store.refresh(), disabled: busy }, t2("common.retry"))), state.saveError && /* @__PURE__ */ import_react10.default.createElement("div", { className: "nr-alert", role: "alert" }, /* @__PURE__ */ import_react10.default.createElement("span", null, t2("settings.saveFailed"), " · ", state.saveError), /* @__PURE__ */ import_react10.default.createElement(Btn, { onClick: () => store.flushSettings() }, t2("common.retry"))), error && /* @__PURE__ */ import_react10.default.createElement("div", { className: "nr-alert", role: "alert" }, /* @__PURE__ */ import_react10.default.createElement("span", null, error), /* @__PURE__ */ import_react10.default.createElement(Btn, { tone: "ghost", onClick: () => setError("") }, t2("common.close")))), state.ready && /* @__PURE__ */ import_react10.default.createElement("div", { id: `${id}-panel`, role: "tabpanel", "aria-labelledby": `${id}-${tab}` }, tab === "library" && /* @__PURE__ */ import_react10.default.createElement(LibraryTab, { ...{ t: t2, state, names, busy, perform, importer }, onPick: pick }), tab === "chapters" && /* @__PURE__ */ import_react10.default.createElement(
    ChapterTab,
    {
      key: outline.key,
      ...{ t: t2, outline, at, busy, locate },
      hasBook: Boolean(current),
      onShelf: () => setTab("library"),
      onJump: jump
    }
  ), tab === "style" && /* @__PURE__ */ import_react10.default.createElement(StyleTab, { t: t2 }), tab === "stealth" && /* @__PURE__ */ import_react10.default.createElement(StealthTab, { t: t2 })));
}
function ConsoleSummary({ t: t2 }) {
  useStyle();
  const state = useStore();
  const current = state.books.find((book) => book.id === state.currentBookId);
  if (!current) return /* @__PURE__ */ import_react10.default.createElement("span", { className: "nr-note" }, t2("summary.empty"));
  const now = bookProgress(current, state.progress[current.id], state.settings.density);
  return /* @__PURE__ */ import_react10.default.createElement("span", { className: "nr-note nr-num" }, current.title, " · ", now.total > 0 ? `${now.percent}%` : `${Math.round(current.bytes / 1024)} KB`);
}

// src/client/shell/board.js
var open = false;
var listeners = /* @__PURE__ */ new Set();
var board = {
  get: () => open,
  toggle(next) {
    open = typeof next === "boolean" ? next : !open;
    for (const listener of listeners) listener();
  },
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }
};

// src/client/stealth/pages.js
function isHighSurrogate(code) {
  return code >= 55296 && code <= 56319;
}
function isLowSurrogate(code) {
  return code >= 56320 && code <= 57343;
}
function charSpan(text, index) {
  let start = Math.max(0, Math.min(text.length - 1, index));
  if (start > 0 && isLowSurrogate(text.charCodeAt(start)) && isHighSurrogate(text.charCodeAt(start - 1))) {
    start -= 1;
  }
  let end = start + 1;
  if (end < text.length && isHighSurrogate(text.charCodeAt(start)) && isLowSurrogate(text.charCodeAt(end))) {
    end += 1;
  }
  return [start, end];
}
function measurePages(paragraph) {
  const { left, width } = paragraph.getBoundingClientRect();
  if (!width) return null;
  const rawGap = parseFloat(getComputedStyle(paragraph).columnGap);
  const gap = Number.isFinite(rawGap) ? rawGap : 0;
  const stride = width + gap;
  const node = paragraph.firstChild;
  const pages = [{ offset: 0, x: 0 }];
  if (!node || node.nodeType !== 3 || !node.data.length || stride <= 0) return pages;
  if (paragraph.scrollWidth <= Math.ceil(width)) return pages;
  const range = document.createRange();
  const text = node.data;
  const columnAt = (i) => {
    const [start2, end] = charSpan(text, i);
    range.setStart(node, start2);
    range.setEnd(node, end);
    const rect = range.getBoundingClientRect();
    return Math.max(0, Math.floor((rect.left - left + gap / 2) / stride));
  };
  const last = columnAt(text.length - 1);
  let start = 0;
  for (let column = 1; column <= last; column++) {
    let low = start, high = text.length - 1;
    while (low < high) {
      const mid = low + high >>> 1;
      if (columnAt(mid) < column) low = mid + 1;
      else high = mid;
    }
    start = charSpan(text, low)[0];
    const leading = text.slice(start).search(/\S/);
    if (leading < 0) break;
    const first = charSpan(text, start + leading)[0];
    column = Math.max(column, columnAt(first));
    pages.push({ offset: first, x: column * stride });
  }
  return pages;
}

// src/client/stealth/ReadingBlock.js
var bookmark;
function passageSignature(passage) {
  const text = passage.text || "";
  return {
    bookId: passage.bookId,
    density: passage.density,
    index: passage.index,
    textLen: text.length,
    head: text.slice(0, 16),
    tail: text.slice(-16)
  };
}
function samePassage(mark, passage) {
  if (!mark || !passage) return false;
  const text = passage.text || "";
  return mark.bookId === passage.bookId && mark.density === passage.density && mark.index === passage.index && mark.textLen === text.length && mark.head === text.slice(0, 16) && mark.tail === text.slice(-16);
}
var ICONS2 = {
  book: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 3.2A1.2 1.2 0 0 1 3.7 2h3.1c.6 0 1.1.5 1.1 1.1V14H3.7a1.2 1.2 0 0 1-1.2-1.2z"/><path d="M8 3.1c0-.6.5-1.1 1.1-1.1h3.1c.66 0 1.2.54 1.2 1.2v9.6c0 .66-.54 1.2-1.2 1.2H8"/></svg>',
  log: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5l3.2 3L4 11M8.8 11H12"/></svg>',
  prev: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M9.8 4L5.8 8l4 4"/></svg>',
  next: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M6.2 4l4 4-4 4"/></svg>',
  close: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6"/></svg>'
};
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== void 0) node.textContent = text;
  return node;
}
var ReadingBlock = class {
  /**
   * @param {{ area: Element, kind: 'tool'|'think', t: (key: string) => string,
   *   advanceOnOpen?: boolean, onClose?: () => void }} options
   */
  constructor({ area, kind, t: t2, advanceOnOpen = false, onClose }) {
    this.area = area;
    this.kind = kind;
    this.t = t2;
    this.advanceOnOpen = advanceOnOpen;
    this.onClose = onClose;
    this.passage = null;
    this.hidden = false;
    this.destroyed = false;
    this.busy = false;
    this.pages = [];
    this.page = 0;
    this.markKind = "";
    this.root = this.build();
  }
  build() {
    const root = el("div", "nr-block");
    root.tabIndex = -1;
    root.dataset.novelReader = "1";
    this.root = root;
    const bar = el("div", "nr-bar");
    this.markNode = el("span", "nr-mark");
    this.labelNode = el("span", "nr-label");
    this.titleNode = el("b", "nr-title");
    this.sepNode = el("span", "nr-sep", "·");
    this.chapterNode = el("span", "nr-chapter");
    this.labelNode.append(this.titleNode, this.sepNode, this.chapterNode);
    this.labelNode.addEventListener("click", (event) => {
      if (store.state.settings.disguise !== "subtle") return;
      event.preventDefault();
      event.stopPropagation();
      board.toggle();
    });
    this.countNode = el("span", "nr-count nr-num");
    this.pageNode = el("span", "nr-page nr-num");
    this.pageNode.setAttribute("aria-live", "polite");
    const tools = el("div", "nr-tools");
    this.prevBtn = this.button("prev", "passage.prev", () => this.step(-1));
    this.nextBtn = this.button("next", "passage.next", () => this.step(1));
    const toolsSep = el("span", "nr-tools-sep");
    toolsSep.setAttribute("aria-hidden", "true");
    this.closeBtn = this.button("close", "passage.close", () => this.close());
    tools.append(this.prevBtn, this.nextBtn, toolsSep, this.closeBtn);
    this.progressFill = el("i");
    const progress = el("div", "nr-bar-progress");
    progress.append(this.progressFill);
    bar.append(this.markNode, this.labelNode, this.countNode, this.pageNode, tools, progress);
    const body = el("div", "nr-body");
    this.textNode = el("p", "nr-text");
    body.append(this.textNode);
    this.toast = el("div", "nr-toast");
    this.toast.setAttribute("role", "status");
    bar.prepend(this.toast);
    root.append(bar, body);
    this.bar = bar;
    this.body = body;
    this.applyLook();
    return root;
  }
  button(icon, key, onClick) {
    const node = el("button", "nr-ic");
    node.type = "button";
    node.dataset.key = key;
    node.setAttribute("aria-label", this.t(key));
    node.title = this.t(key);
    node.innerHTML = ICONS2[icon];
    node.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      onClick();
    });
    return node;
  }
  /** 字号、行距、字距、墨色、字体与伪装抬头都走 CSS 变量，改设置不必重建 DOM。 */
  applyLook() {
    const settings = store.state.settings;
    this.root.dataset.disguise = settings.disguise;
    this.root.dataset.ink = settings.inkTone || "soft";
    this.root.style.setProperty("--nr-fs", `${settings.fontSize}px`);
    this.root.style.setProperty("--nr-lh", String(settings.lineHeight));
    this.root.style.setProperty("--nr-ls", `${settings.letterSpacing ?? 0.01}em`);
    this.root.style.setProperty("--nr-font", fontStack(settings));
    this.root.style.setProperty("--nr-rows", { short: 7, medium: 11, long: 15 }[settings.density]);
    if (this.markNode) {
      const nextMark = settings.disguise === "log" ? "log" : "book";
      if (this.markKind !== nextMark) {
        this.markKind = nextMark;
        this.markNode.innerHTML = ICONS2[nextMark];
      }
    }
    if (this.labelNode) {
      const interactive = settings.disguise === "subtle";
      this.labelNode.dataset.interactive = interactive ? "true" : "false";
      this.labelNode.title = interactive ? this.t("passage.openPanel") : "";
    }
  }
  syncLabels() {
    for (const node of this.root.querySelectorAll(".nr-ic[data-key]")) {
      node.setAttribute("aria-label", this.t(node.dataset.key));
      node.title = this.t(node.dataset.key);
    }
    if (this.labelNode && store.state.settings.disguise === "subtle") {
      this.labelNode.title = this.t("passage.openPanel");
    }
  }
  mount() {
    this.area.append(this.root);
    this.renderSkeleton();
    this.syncButtons();
    this.resizeFrame = 0;
    this.resize = new ResizeObserver(() => {
      if (this.resizeFrame || this.destroyed) return;
      this.resizeFrame = requestAnimationFrame(() => {
        this.resizeFrame = 0;
        this.paginate();
      });
    });
    this.resize.observe(this.body);
    this.onFonts = () => this.paginate();
    document.fonts.addEventListener("loadingdone", this.onFonts);
    this.unsubscribe = store.subscribe(() => this.onStore());
    this.load().then((passage) => {
      if (this.advanceOnOpen && passage && passage === this.passage) this.step(1);
    });
    return this;
  }
  renderSkeleton() {
    this.body.replaceChildren();
    const skeleton = el("div", "nr-skeleton");
    skeleton.append(el("span"), el("span"), el("span"));
    this.body.append(skeleton);
    this.titleNode.textContent = this.t("passage.loading");
    this.sepNode.textContent = "";
    this.chapterNode.textContent = "";
    this.countNode.textContent = "";
    this.progressFill.style.width = "0%";
  }
  async load() {
    if (!store.state.currentBookId) {
      this.showMessage(this.t("passage.empty"));
      return;
    }
    const passage = await store.read();
    if (this.destroyed || !passage || passage !== store.state.passage) return;
    if (passage !== this.passage) this.applyPassage(passage);
    return passage;
  }
  async step(delta) {
    if (this.destroyed || this.busy || store.state.reading || !this.passage || !this.pages.length) return;
    if (delta < 0 ? this.prevBtn.disabled : this.nextBtn.disabled) return;
    this.toast.dataset.show = "false";
    if (this.pages[this.page + delta]) {
      this.showPage(this.page + delta);
      return;
    }
    this.busy = true;
    this.backwards = delta < 0;
    const focused = document.activeElement;
    this.syncButtons();
    try {
      await store.step(delta);
      if (!this.destroyed && store.state.readError) this.flash(this.t("passage.error"));
    } finally {
      this.backwards = false;
      this.busy = false;
      if (!this.destroyed) {
        this.syncButtons();
        if (document.activeElement === this.root && this.bar.contains(focused) && !focused.disabled) {
          focused.focus({ preventScroll: true });
        }
      }
    }
  }
  applyPassage(passage) {
    const previous = this.passage;
    this.passage = passage;
    this.pages = [];
    this.anchor = samePassage(bookmark, passage) ? bookmark.offset : 0;
    if (this.backwards && previous?.bookId === passage.bookId && passage.index === previous.index - 1) {
      this.anchor = Infinity;
    }
    this.renderBody();
    this.renderHeader();
    this.paginate();
  }
  renderBody() {
    const passage = this.passage;
    const settings = store.state.settings;
    this.textNode.dataset.empty = passage.text ? "false" : "true";
    this.textNode.textContent = passage.text ? formatPassageText(passage.text, {
      textIndent: settings.textIndent,
      startsParagraph: passage.startsParagraph
    }) : this.t("passage.end");
    if (!this.textNode.isConnected) this.body.replaceChildren(this.textNode);
  }
  paginate() {
    if (!this.passage || this.destroyed) return;
    const pages = measurePages(this.textNode);
    if (!pages) return;
    this.pages = pages;
    const index = Math.max(0, pages.findLastIndex((page) => page.offset <= this.anchor));
    this.showPage(index, this.anchor === Infinity);
  }
  showPage(index, remember = true) {
    this.page = index;
    const page = this.pages[index];
    if (remember) this.anchor = page.offset;
    bookmark = { ...passageSignature(this.passage), offset: this.anchor };
    this.textNode.style.transform = `translateX(${-page.x}px)`;
    this.syncButtons();
  }
  renderHeader() {
    const passage = this.passage;
    const settings = store.state.settings;
    const counter = `${passage.index + 1}/${passage.total}`;
    if (settings.disguise === "log") {
      this.titleNode.textContent = settings.disguiseLabel || "trace.log";
      this.sepNode.textContent = "·";
      this.chapterNode.textContent = `#${counter}`;
      this.countNode.textContent = "";
    } else {
      this.titleNode.textContent = settings.disguise === "bare" ? "" : passage.title || this.t("passage.untitled");
      this.sepNode.textContent = settings.disguise !== "bare" && passage.chapter ? "·" : "";
      this.chapterNode.textContent = settings.disguise === "bare" ? "" : passage.chapter || "";
      this.countNode.textContent = counter;
    }
    this.progressFill.style.width = `${Math.max(0.6, passage.percent || 0)}%`;
  }
  showMessage(message) {
    this.titleNode.textContent = "";
    this.sepNode.textContent = "";
    this.chapterNode.textContent = "";
    this.countNode.textContent = "";
    this.progressFill.style.width = "0%";
    this.textNode.style.transform = "";
    this.body.replaceChildren();
    this.textNode.dataset.empty = "true";
    this.textNode.textContent = message;
    this.body.append(this.textNode);
    this.syncButtons();
  }
  syncButtons() {
    const passage = this.passage;
    const pending = this.busy || store.state.reading;
    const ready = Boolean(passage && this.pages.length);
    const start = ready && this.page === 0 && passage.index === 0;
    const end = ready && this.page === this.pages.length - 1 && passage.index >= passage.total - 1;
    const blocked = pending || !ready;
    if (document.activeElement === this.prevBtn && (blocked || start) || document.activeElement === this.nextBtn && (blocked || end)) {
      this.root.focus({ preventScroll: true });
    }
    this.root.setAttribute("aria-busy", String(pending));
    this.prevBtn.disabled = blocked || start;
    this.nextBtn.disabled = blocked || end;
    const multi = this.pages.length > 1;
    const status = end ? this.t("passage.finished") : multi ? `${this.page + 1}/${this.pages.length}` : "";
    if (this.pageNode.textContent !== status) this.pageNode.textContent = status;
    this.pageNode.title = multi && !end ? this.t("passage.pages") : "";
    this.prevBtn.dataset.key = this.page > 0 ? "page.prev" : "passage.prev";
    this.nextBtn.dataset.key = this.page + 1 < this.pages.length ? "page.next" : "passage.next";
    this.syncLabels();
  }
  flash(text) {
    this.toast.textContent = text;
    this.toast.dataset.show = "true";
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toast.dataset.show = "false";
    }, 2400);
  }
  /** 设置、语言或别处翻页后同步，已挂着的这块立刻跟着变。 */
  onStore() {
    this.syncSettings();
    const { passage, currentBookId, reading, readError } = store.state;
    if (!passage) {
      if (this.passage) {
        this.passage = null;
        this.pages = [];
        this.page = 0;
        this.renderSkeleton();
      }
      if (!currentBookId || readError) this.showMessage(currentBookId ? readError : this.t("passage.empty"));
      else if (!reading) this.load();
      else this.syncButtons();
    } else if (passage !== this.passage) this.applyPassage(passage);
    else this.syncButtons();
  }
  syncSettings() {
    const prev = this.settings;
    if (prev === store.state.settings) return;
    this.settings = store.state.settings;
    this.applyLook();
    if (this.passage) {
      if (prev?.textIndent !== this.settings.textIndent) this.renderBody();
      this.renderHeader();
      this.paginate();
    }
    if (!store.state.settings.enabled) this.setHidden(true);
  }
  /** 老板键用：只是不显示，不销毁，回来还能接着读。 */
  setHidden(hidden) {
    this.hidden = hidden;
    this.root.dataset.hidden = hidden ? "true" : "false";
  }
  close() {
    this.destroy();
    this.onClose?.();
  }
  destroy() {
    this.destroyed = true;
    this.unsubscribe?.();
    this.resize?.disconnect();
    if (this.resizeFrame) {
      cancelAnimationFrame(this.resizeFrame);
      this.resizeFrame = 0;
    }
    document.fonts.removeEventListener("loadingdone", this.onFonts);
    clearTimeout(this.toastTimer);
    this.root.remove();
  }
};

// src/client/stealth/adapter.js
var ROW = "[data-disclosure-row]";
var AREA = '[data-tool], [data-variant="think"]';
var OWN = "[data-novel-reader]";
var OPEN_TRIES = 42;
function areaOf(node) {
  const area = node.closest?.(AREA);
  if (!area) return null;
  return { area, kind: area.hasAttribute("data-tool") ? "tool" : "think" };
}
function regionOf({ area, kind }) {
  if (kind === "think") return "think";
  return regionOfTool(area.getAttribute("data-tool") || "");
}
function isEditing(node) {
  const target = node instanceof HTMLElement ? node : null;
  if (!target) return false;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('.nr-console, input, textarea, select, [contenteditable="true"]'));
}
function installStealth({ t: t2 }) {
  retainStyle();
  store.load();
  let active = null;
  let activeArea = null;
  let lastArea = null;
  let observer = null;
  let frame = 0;
  let openFrame = 0;
  let openTries = 0;
  let bossHidden = false;
  let disposed = false;
  const cancelWait = () => {
    if (openFrame) {
      cancelAnimationFrame(openFrame);
      openFrame = 0;
    }
  };
  const setBossHidden = (next) => {
    bossHidden = next;
    document.documentElement.classList.toggle("nr-boss-hide", bossHidden);
  };
  const teardown = (remember = true) => {
    cancelWait();
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    if (active) {
      lastArea = activeArea;
      active.destroy();
      active = null;
      activeArea = null;
    } else if (!remember) {
      lastArea = null;
    }
  };
  const watch = (area) => {
    observer?.disconnect();
    observer = new MutationObserver((mutations) => {
      if (active && mutations.every((m) => active.root.contains(m.target))) return;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (disposed || !active) return;
        if (!area.isConnected) {
          teardown(false);
          return;
        }
        const open2 = area.querySelector(`${ROW}[aria-expanded="true"]`);
        if (!open2) {
          teardown();
          return;
        }
        if (active.root.parentNode !== area || area.lastElementChild !== active.root) {
          area.append(active.root);
        }
      });
    });
    observer.observe(area, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-expanded"] });
  };
  const mount = (area, kind) => {
    if (disposed) return;
    const continueOnReopen = store.state.settings.continueOnReopen;
    const advanceOnOpen = continueOnReopen && lastArea === area && Boolean(lastArea);
    teardown(false);
    activeArea = area;
    active = new ReadingBlock({
      area,
      kind,
      t: t2,
      advanceOnOpen,
      onClose: () => teardown()
    });
    active.mount();
    watch(area);
  };
  const waitForOpen = (area, kind) => {
    cancelWait();
    openTries = 0;
    const tick = () => {
      openFrame = 0;
      if (disposed) return;
      if (!area.isConnected) return;
      if (area.querySelector(`${ROW}[aria-expanded="true"]`)) {
        mount(area, kind);
        return;
      }
      openTries += 1;
      if (openTries < OPEN_TRIES) openFrame = requestAnimationFrame(tick);
    };
    openFrame = requestAnimationFrame(tick);
  };
  const onClick = (event) => {
    if (!event.isTrusted || disposed || bossHidden) return;
    const settings = store.state.settings;
    if (!settings.enabled) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target || target.closest(OWN)) return;
    const row = target.closest(ROW);
    if (!row) return;
    const info = areaOf(row);
    if (!info) return;
    if (!settings.regions[regionOf(info)]) return;
    if (settings.trigger === "alt" && !event.altKey) return;
    if (active && activeArea === info.area) {
      active.setHidden(!active.hidden);
      return;
    }
    if (row.getAttribute("aria-expanded") === "false") waitForOpen(info.area, info.kind);
    else mount(info.area, info.kind);
  };
  const onKeyDown = (event) => {
    if (disposed) return;
    const settings = store.state.settings;
    if (settings.bossKey && event.altKey && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.isComposing && event.code === "KeyH") {
      event.preventDefault();
      setBossHidden(!bossHidden);
      return;
    }
    if (bossHidden || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    if (isEditing(event.target) || event.isComposing) return;
    if (!active || active.hidden) return;
    const engaged = active.root.matches(":hover") || active.root.contains(document.activeElement) || document.activeElement === active.root;
    if (!engaged) return;
    if (event.key === "ArrowRight" || event.key === "n" || event.key === "N") {
      event.preventDefault();
      active.step(1);
    } else if (event.key === "ArrowLeft" || event.key === "p" || event.key === "P") {
      event.preventDefault();
      active.step(-1);
    } else if (event.code === "Space" && !(document.activeElement instanceof HTMLButtonElement)) {
      event.preventDefault();
      active.step(event.shiftKey ? -1 : 1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      active.close();
    }
  };
  const onBlur = () => {
    if (!store.state.settings.hideOnBlur) return;
    if (active) active.setHidden(true);
    if (board.get()) board.toggle(false);
  };
  const unsubscribe = store.subscribe(() => {
    if (!store.state.settings.bossKey && bossHidden) setBossHidden(false);
    if (!active) return;
    active.syncSettings();
    if (!store.state.settings.enabled) active.setHidden(true);
  });
  document.addEventListener("click", onClick, true);
  document.addEventListener("keydown", onKeyDown, true);
  window.addEventListener("blur", onBlur);
  return () => {
    disposed = true;
    unsubscribe();
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("keydown", onKeyDown, true);
    window.removeEventListener("blur", onBlur);
    if (frame) cancelAnimationFrame(frame);
    cancelWait();
    teardown(false);
    setBossHidden(false);
    releaseStyle();
  };
}

// src/client/shell/QuickBoard.jsx
var import_react11 = __toESM(require("react"), 1);
var GEOM_KEY = "novel-reader.panel";
function clampGeom(x, y, width) {
  const maxX = Math.max(8, window.innerWidth - width - 8);
  const maxY = Math.max(44, window.innerHeight - 96);
  return {
    x: Math.min(maxX, Math.max(8, x)),
    y: Math.min(maxY, Math.max(44, y))
  };
}
function defaultGeom() {
  const width = Math.min(484, window.innerWidth - 20);
  return clampGeom(window.innerWidth - width - 24, window.innerHeight - Math.min(600, window.innerHeight * 0.74) - 40, width);
}
function readGeom() {
  try {
    const raw = JSON.parse(localStorage.getItem(GEOM_KEY) || "null");
    if (raw && Number.isFinite(raw.x) && Number.isFinite(raw.y)) return raw;
  } catch {
  }
  return null;
}
function QuickBoard({ t: t2 }) {
  useStyle();
  const [open2, setOpen] = (0, import_react11.useState)(board.get());
  const [geom, setGeom] = (0, import_react11.useState)(() => readGeom() || defaultGeom());
  const panelRef = (0, import_react11.useRef)(null);
  const dragRef = (0, import_react11.useRef)(null);
  const geomRef = (0, import_react11.useRef)(geom);
  geomRef.current = geom;
  (0, import_react11.useEffect)(() => board.subscribe(() => setOpen(board.get())), []);
  (0, import_react11.useEffect)(() => {
    if (!open2) return;
    const onKey = (event) => {
      if (event.key === "Escape" && !event.defaultPrevented && !event.isComposing) board.toggle(false);
    };
    const onPointer = (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (panelRef.current?.contains(target)) return;
      if (target.closest(".nr-pill")) return;
      board.toggle(false);
    };
    const onResize = () => {
      setGeom((current) => {
        const width = panelRef.current?.offsetWidth || 420;
        return clampGeom(current.x, current.y, width);
      });
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer, true);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open2]);
  (0, import_react11.useLayoutEffect)(() => {
    const width = panelRef.current?.offsetWidth || 420;
    setGeom((current) => clampGeom(current.x, current.y, width));
  }, [open2]);
  if (!open2) return null;
  const startDrag = (event) => {
    if (event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest("button")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { dx: event.clientX - geom.x, dy: event.clientY - geom.y };
  };
  const moveDrag = (event) => {
    if (!dragRef.current) return;
    const width = panelRef.current?.offsetWidth || 420;
    const next = clampGeom(event.clientX - dragRef.current.dx, event.clientY - dragRef.current.dy, width);
    geomRef.current = next;
    setGeom(next);
  };
  const endDrag = () => {
    if (!dragRef.current) return;
    dragRef.current = null;
    try {
      localStorage.setItem(GEOM_KEY, JSON.stringify(geomRef.current));
    } catch {
    }
  };
  return /* @__PURE__ */ import_react11.default.createElement("div", { className: "nr-panel", role: "dialog", "aria-label": t2("panel.title"), style: { left: geom.x, top: geom.y }, ref: panelRef }, /* @__PURE__ */ import_react11.default.createElement(
    "header",
    {
      className: "nr-panel-head",
      onPointerDown: startDrag,
      onPointerMove: moveDrag,
      onPointerUp: endDrag,
      onPointerCancel: endDrag
    },
    /* @__PURE__ */ import_react11.default.createElement("span", { className: "nr-panel-title" }, t2("panel.title")),
    /* @__PURE__ */ import_react11.default.createElement("div", { className: "nr-tools" }, /* @__PURE__ */ import_react11.default.createElement("button", { type: "button", className: "nr-ic", "aria-label": t2("common.close"), onClick: () => board.toggle(false) }, /* @__PURE__ */ import_react11.default.createElement("svg", { "aria-hidden": "true", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round" }, /* @__PURE__ */ import_react11.default.createElement("path", { d: "M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6" }))))
  ), /* @__PURE__ */ import_react11.default.createElement("div", { className: "nr-panel-body" }, /* @__PURE__ */ import_react11.default.createElement(ConsoleView, { t: t2 })));
}

// src/client/shell/QuickPill.jsx
var import_react12 = __toESM(require("react"), 1);
function QuickPill({ t: t2 }) {
  useStyle();
  const state = useStore();
  const [open2, setOpen] = (0, import_react12.useState)(board.get());
  (0, import_react12.useEffect)(() => board.subscribe(() => setOpen(board.get())), []);
  if (!state.settings.showDockPill) return null;
  return /* @__PURE__ */ import_react12.default.createElement(
    "button",
    {
      type: "button",
      className: "nr-pill",
      "data-open": open2 ? "true" : "false",
      "aria-expanded": open2,
      "aria-label": t2("pill.label"),
      title: t2("pill.label"),
      onClick: () => board.toggle()
    },
    /* @__PURE__ */ import_react12.default.createElement("svg", { "aria-hidden": "true", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round", strokeLinejoin: "round" }, /* @__PURE__ */ import_react12.default.createElement("path", { d: "M2.8 3.4A1.4 1.4 0 0 1 4.2 2h2.6c.66 0 1.2.54 1.2 1.2V14H4.2a1.4 1.4 0 0 1-1.4-1.4z" }), /* @__PURE__ */ import_react12.default.createElement("path", { d: "M8.2 3.2c0-.66.54-1.2 1.2-1.2h2.6c.77 0 1.4.63 1.4 1.4v9.2c0 .77-.63 1.4-1.4 1.4H8.2" }))
  );
}

// src/client/index.jsx
var inject = ["slots", "locale"];
var NS = "novel-reader";
function ReaderIcon({ size = 16, active }) {
  return /* @__PURE__ */ import_react13.default.createElement(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      "aria-hidden": "true",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: active ? 2 : 1.7,
      strokeLinecap: "round",
      strokeLinejoin: "round"
    },
    /* @__PURE__ */ import_react13.default.createElement("path", { d: "M12 6Q7.5 3.3 2 5v14q5.5-1.7 10 1 4.5-2.7 10-1V5q-5.5-1.7-10 1v14" }),
    /* @__PURE__ */ import_react13.default.createElement("path", { d: "M17 4.4V11l1.6-1.2 1.5 1.2V4.6" })
  );
}
function apply(ctx) {
  ctx.effect(() => {
    const sync = () => {
      const language = ctx.locale.getLocale().active;
      if (store.state.language === language) return;
      setLanguage(language);
      store.patch({ language });
    };
    sync();
    return ctx.locale.subscribe(sync);
  });
  ctx.effect(() => installStealth({ t }));
  ctx.effect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    const flushOnExit = () => {
      if (store.dirty) store.flushSettings(true);
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flushOnExit();
    };
    window.addEventListener("pagehide", flushOnExit);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", flushOnExit);
      document.removeEventListener("visibilitychange", onVisibility);
      flushOnExit();
    };
  });
  ctx.slots.inject(
    "settings.section",
    () => ctx.slots.register(
      { name: "settings.section", id: NS, order: 65, label: () => t("settings.title"), locale: NS },
      () => /* @__PURE__ */ import_react13.default.createElement(ConsoleView, { t })
    )
  );
  ctx.slots.inject(
    "settings.section.icon",
    () => ctx.slots.register({ name: "settings.section.icon", id: NS }, ReaderIcon)
  );
  ctx.slots.inject(
    "plugins.bundle.config",
    () => ctx.slots.register(
      { name: "plugins.bundle.config", key: NS, locale: NS },
      (props) => props.view === "summary" ? /* @__PURE__ */ import_react13.default.createElement(ConsoleSummary, { t }) : /* @__PURE__ */ import_react13.default.createElement(ConsoleView, { t })
    )
  );
  ctx.slots.inject(
    "conversation.composer.dock",
    () => ctx.slots.register({ name: "conversation.composer.dock", id: `${NS}.pill`, order: 25, locale: NS }, (props) => /* @__PURE__ */ import_react13.default.createElement(QuickPill, { t }))
  );
  ctx.slots.inject(
    "shell.overlay",
    () => ctx.slots.register({ name: "shell.overlay", id: `${NS}.board`, order: 25, locale: NS }, (props) => /* @__PURE__ */ import_react13.default.createElement(QuickBoard, { t }))
  );
}
    return module.exports;
  },
});
