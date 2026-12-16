/* 由 src/client/ 构建，勿手改。运行 npm run build。 */
window.__ModuleLoader__.load({
  id: 'novel-reader',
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
var import_react11 = __toESM(require("react"), 1);

// src/client/console/ConsoleView.jsx
var import_react8 = __toESM(require("react"), 1);

// src/client/core/useStore.js
var import_react = require("react");
var import_react2 = require("react");

// src/shared/defaults.js
var DENSITY_ORDER = ["short", "medium", "long"];
var TRIGGERS = ["alt", "direct"];
var DISGUISES = ["subtle", "log", "bare"];
var FONT_FAMILIES = ["serif", "sans", "kai", "fangsong", "mono", "custom"];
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
  fontSize: 13.5,
  /** 行高倍数。 */
  lineHeight: 1.85,
  /** 字体风格：serif | sans | mono。 */
  fontFamily: "serif",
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
    fontSize: clampNumber(raw.fontSize, 11, 20, DEFAULT_SETTINGS.fontSize),
    lineHeight: clampNumber(raw.lineHeight, 1.4, 2.4, DEFAULT_SETTINGS.lineHeight),
    fontFamily: pickEnum(raw.fontFamily, FONT_FAMILIES, DEFAULT_SETTINGS.fontFamily),
    customFont: typeof raw.customFont === "string" ? raw.customFont.trim().replace(/[\x00-\x1f]/g, "").slice(0, 80) : "",
    showDockPill: bool(raw.showDockPill, DEFAULT_SETTINGS.showDockPill)
  };
}

// locale/zh.json
var zh_default = {
  meta: {
    title: "小说摸鱼",
    description: "把本地 TXT、MD、EPUB 小说藏进工具行：按住 Option（Windows / Linux 为 Alt）点开任意一次工具调用的展开区，正文就接在原文后面，普通点击完全不打扰。插件 → 小说摸鱼 里管理书库、触发方式和排版。文件只存本地 $DSH_HOME/novel-reader/books，不向模型发请求。",
    detail: "docs/DETAIL.zh.md"
  },
  "tab.library": "书库",
  "tab.stealth": "隐蔽",
  "tab.style": "排版",
  "now.empty": "还没有选书",
  "console.loading": "读取中",
  "summary.empty": "未选书",
  "library.import": "拖入或点击选择",
  "library.importing": "导入中",
  "library.import.hint": "TXT · MD · EPUB",
  "library.import.fail": "导入失败",
  "library.empty": "书架是空的",
  "library.current": "在读",
  "library.toc": "目录",
  "library.toc.fail": "目录读取失败",
  "library.loading": "载入中",
  "library.delete": "删除",
  "library.delete.confirm": "确认删除",
  "library.delete.fail": "删除失败",
  "library.dir": "书库目录",
  "library.refresh": "刷新",
  "style.fontFamily.serif": "宋体",
  "style.fontFamily.sans": "黑体",
  "style.fontFamily.kai": "楷体",
  "style.fontFamily.fangsong": "仿宋",
  "style.fontFamily.custom": "自定义",
  "style.customFont": "字体名",
  "style.customFont.hint": "填本机已装的字体，找不到就回落宋体",
  "style.customFont.placeholder": "例如 思源宋体 CN",
  "stealth.enabled": "总开关",
  "stealth.trigger": "触发方式",
  "stealth.trigger.hint": "按住 Option 点开，普通点击不受影响",
  "stealth.trigger.alt": "Option + 点击",
  "stealth.trigger.direct": "直接点击",
  "stealth.regions": "挂载位置",
  "stealth.continue": "接着读",
  "stealth.disguise": "伪装抬头",
  "stealth.disguise.hint": "日志样式看着像一次命令输出",
  "stealth.disguise.subtle": "书名",
  "stealth.disguise.log": "日志",
  "stealth.disguise.bare": "无头",
  "stealth.disguiseLabel": "前缀",
  "stealth.bossKey": "老板键",
  "stealth.bossKey.hint": "Option + H 立即隐藏",
  "stealth.hideOnBlur": "失焦隐藏",
  "stealth.dock": "输入框入口",
  "region.command": "命令",
  "region.read": "读文件",
  "region.search": "搜索",
  "region.edit": "改文件",
  "region.other": "其他工具",
  "region.think": "思考",
  "style.density": "每段长度",
  "style.density.short": "短",
  "style.density.medium": "中",
  "style.density.long": "长",
  "style.fontSize": "字号",
  "style.lineHeight": "行距",
  "style.fontFamily": "字体",
  "style.fontFamily.mono": "等宽",
  "style.preview.sample": "雨停的时候，屋檐上还在滴水。她把书翻到折角那一页，一行一行往下读，直到走廊尽头的灯灭掉。",
  "style.backup": "备份",
  "style.backup.hint": "只含书目与进度，不含正文",
  "style.export": "导出",
  "style.export.done": "已导出",
  "style.restore": "导入",
  "style.restore.done": "已合并 {count} 条进度",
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
  "passage.loading": "载入中",
  "passage.empty": "书库是空的，去插件设置里导入一本",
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
    title: "Novel Reader",
    description: "Hides local TXT, MD and EPUB novels inside tool rows: hold Option (Alt on Windows and Linux) and click any tool call to open its body, and the page appears right below it. A normal click stays untouched. Manage the library, trigger and typography under Plugins → Novel Reader. Files stay in $DSH_HOME/novel-reader/books and no model requests are made.",
    detail: "docs/DETAIL.md"
  },
  "tab.library": "Library",
  "tab.stealth": "Stealth",
  "tab.style": "Layout",
  "now.empty": "No book selected",
  "console.loading": "Loading",
  "summary.empty": "No book",
  "library.import": "Drop files or click",
  "library.importing": "Importing",
  "library.import.hint": "TXT · MD · EPUB",
  "library.import.fail": "Import failed",
  "library.empty": "Library is empty",
  "library.current": "Reading",
  "library.toc": "Chapters",
  "library.toc.fail": "Could not read chapters",
  "library.loading": "Loading",
  "library.delete": "Delete",
  "library.delete.confirm": "Confirm",
  "library.delete.fail": "Delete failed",
  "library.dir": "Library folder",
  "library.refresh": "Refresh",
  "style.fontFamily.serif": "Song",
  "style.fontFamily.sans": "Hei",
  "style.fontFamily.kai": "Kai",
  "style.fontFamily.fangsong": "Fangsong",
  "style.fontFamily.custom": "Custom",
  "style.customFont": "Font name",
  "style.customFont.hint": "An installed font family; falls back to serif",
  "style.customFont.placeholder": "e.g. Source Han Serif CN",
  "stealth.enabled": "Enabled",
  "stealth.trigger": "Trigger",
  "stealth.trigger.hint": "Hold Option to open, plain clicks stay untouched",
  "stealth.trigger.alt": "Option + click",
  "stealth.trigger.direct": "Plain click",
  "stealth.regions": "Attach to",
  "stealth.continue": "Continue on reopen",
  "stealth.disguise": "Header style",
  "stealth.disguise.hint": "The log style looks like command output",
  "stealth.disguise.subtle": "Title",
  "stealth.disguise.log": "Log",
  "stealth.disguise.bare": "Bare",
  "stealth.disguiseLabel": "Prefix",
  "stealth.bossKey": "Panic key",
  "stealth.bossKey.hint": "Option + H hides instantly",
  "stealth.hideOnBlur": "Hide on blur",
  "stealth.dock": "Composer entry",
  "region.command": "Commands",
  "region.read": "Files",
  "region.search": "Search",
  "region.edit": "Edits",
  "region.other": "Other tools",
  "region.think": "Reasoning",
  "style.density": "Passage length",
  "style.density.short": "Short",
  "style.density.medium": "Medium",
  "style.density.long": "Long",
  "style.fontSize": "Font size",
  "style.lineHeight": "Line height",
  "style.fontFamily": "Typeface",
  "style.fontFamily.mono": "Mono",
  "style.preview.sample": "The rain had stopped, but the eaves still dripped. She turned to the folded page and read line by line, until the light at the end of the corridor went out.",
  "style.backup": "Backup",
  "style.backup.hint": "Progress only, without book text",
  "style.export": "Export",
  "style.export.done": "Exported",
  "style.restore": "Import",
  "style.restore.done": "Merged {count} progress entries",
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
  "passage.loading": "Loading",
  "passage.empty": "Library is empty. Import a book in the plugin settings.",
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
async function request(path, { method = "GET", body } = {}) {
  const response = await fetch(BASE + path, {
    method,
    credentials: "same-origin",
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
  passage: ({ bookId, index, density } = {}) => {
    const query = new URLSearchParams({ outline: "0" });
    if (bookId) query.set("bookId", bookId);
    if (index !== void 0 && index !== null) query.set("index", String(index));
    if (density) query.set("density", density);
    const search = query.toString();
    return request(`/passage${search ? `?${search}` : ""}`);
  },
  outline: (bookId, density) => request(`/outline?${new URLSearchParams({ bookId, density })}`),
  advance: (body) => request("/advance", { method: "POST", body }),
  select: (bookId) => request("/select", { method: "POST", body: { bookId } }),
  importBook: (body) => request("/import", { method: "POST", body }),
  remove: (id) => request("/delete", { method: "POST", body: { id } }),
  settings: (patch) => request("/settings", { method: "POST", body: { patch } }),
  backup: (withText) => request(`/backup${withText ? "?text=1" : ""}`),
  restore: (backup) => request("/restore", { method: "POST", body: { backup } })
};

// src/client/core/store.js
var EMPTY = {
  ready: false,
  loading: false,
  error: "",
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
    this.patch({ ...change, passage: null, reading: false, readError: "" });
    if (wasReading && this.state.currentBookId) this.read();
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
    if (settings.density !== this.state.settings.density) this.resetReader({ settings });
    else this.patch({ settings });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flushSettings(), 300);
    return settings;
  }
  flushSettings() {
    clearTimeout(this.timer);
    if (!this.dirty) return this.writes;
    const settings = this.state.settings;
    return this.enqueue(async () => {
      try {
        await api.settings(settings);
        if (this.state.settings === settings) this.dirty = false;
      } catch (error) {
        this.patch({ error: error.message });
      }
    });
  }
  select(bookId) {
    return this.enqueue(async () => {
      const { currentBookId, books } = await api.select(bookId);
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
  read() {
    const { currentBookId: bookId, settings: { density }, passage } = this.state;
    if (!bookId) return Promise.resolve(null);
    if (this.pending) return this.pending;
    if (passage && !this.state.readError) return Promise.resolve(passage);
    const revision = ++this.revision;
    this.pending = api.passage({ bookId, density }).then((result) => {
      if (revision !== this.revision) return null;
      this.patch({ passage: result, reading: false });
      return result;
    }).catch((error) => {
      if (revision === this.revision) this.patch({ readError: error.message, reading: false });
      return null;
    }).finally(() => {
      if (revision === this.revision) this.pending = null;
    });
    this.patch({ reading: true, readError: "" });
    return this.pending;
  }
  outline() {
    const { currentBookId: id, settings: { density } } = this.state;
    const key = `${id}|${density}`;
    if (!this.outlines.has(key)) {
      const request2 = api.outline(id, density).catch((error) => {
        this.outlines.delete(key);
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
    const { currentBookId: bookId, settings: { density }, reading } = this.state;
    if (!bookId || reading || !Number.isInteger(index)) return Promise.resolve(null);
    const revision = ++this.revision;
    this.patch({ reading: true, readError: "" });
    return this.enqueue(async () => {
      if (revision !== this.revision) return null;
      try {
        const { passage, progress } = await api.advance({ bookId, density, index });
        const next = { ...this.state.progress, [bookId]: progress };
        if (revision !== this.revision) {
          if (bookId === this.state.currentBookId) this.resetReader({ progress: next });
          return null;
        }
        this.patch({ passage, progress: next, reading: false });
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
function useStore() {
  return (0, import_react2.useSyncExternalStore)(store.subscribe, store.getSnapshot, store.getSnapshot);
}

// src/client/core/style.js
var import_react3 = require("react");

// src/client/styles/tokens.css
var tokens_default = "/* 只吃宿主主题变量，亮/暗色跟着 DSH 走 */\n.nr-console,\n.nr-panel,\n.nr-block {\n  --nr-ink: var(--dsw-alias-label-primary, #1b1d21);\n  --nr-ink-2: var(--dsw-alias-label-secondary, #6b7280);\n  --nr-bg: var(--dsw-alias-bg-layer-1, #ffffff);\n  --nr-bg-2: var(--dsw-alias-bg-layer-2, #f5f6f8);\n  --nr-bg-base: var(--dsw-alias-bg-base, #ffffff);\n  --nr-line: var(--dsw-alias-border-l1, #e6e8ec);\n  --nr-line-2: var(--dsw-alias-border-l2, #d5d9e0);\n  --nr-accent: var(--dsw-alias-brand-primary, #2f6fed);\n  --nr-ok: var(--dsw-alias-state-success-primary, #12805c);\n  --nr-warn: var(--dsw-alias-state-warn-primary, #b45309);\n  --nr-err: var(--dsw-alias-state-error-primary, #d92d20);\n  --nr-ease: cubic-bezier(0.22, 1, 0.36, 1);\n  --nr-spring: cubic-bezier(0.34, 1.42, 0.64, 1);\n  --nr-r: 14px;\n  --nr-fs: 13.5px;\n  --nr-lh: 1.85;\n\n  color: var(--nr-ink);\n  font-size: 13.5px;\n  line-height: 1.55;\n  -webkit-font-smoothing: antialiased;\n}\n\n.nr-console *,\n.nr-panel *,\n.nr-block * {\n  box-sizing: border-box;\n}\n\n.nr-console button,\n.nr-panel button,\n.nr-block button {\n  font-family: inherit;\n}\n\n.nr-console :focus-visible,\n.nr-panel :focus-visible,\n.nr-block :focus-visible,\n.nr-pill:focus-visible {\n  outline: 2px solid var(--nr-accent);\n  outline-offset: 2px;\n}\n\n.nr-num {\n  font-variant-numeric: tabular-nums;\n  font-feature-settings: 'tnum';\n}\n";

// src/client/styles/console.css
var console_default = "/* 设置页：细线卡片 + 弹性控件，对齐 DSH 自带的插件设置语言 */\n\n.nr-console {\n  width: 100%;\n  max-width: 664px;\n  margin: 0 auto;\n  padding: 2px 2px 12px;\n}\n\n/* 当前在读 */\n.nr-now {\n  display: grid;\n  gap: 7px;\n  padding: 14px 16px 13px;\n  margin-bottom: 12px;\n  border: 1px solid var(--nr-line);\n  border-radius: var(--nr-r);\n  background: var(--nr-bg);\n  transition: border-color 0.2s var(--nr-ease);\n}\n.nr-now[data-empty='true'] {\n  border-style: dashed;\n  background: transparent;\n}\n.nr-now-top {\n  display: flex;\n  align-items: baseline;\n  gap: 8px;\n  min-width: 0;\n}\n.nr-now-title {\n  font-size: 14px;\n  font-weight: 600;\n  letter-spacing: -0.01em;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.nr-now-meta {\n  font-size: 12px;\n  color: var(--nr-ink-2);\n  white-space: nowrap;\n}\n.nr-now-hint {\n  font-size: 12.5px;\n  color: var(--nr-ink-2);\n}\n\n/* 进度条：类名避开阅读块的抬头条 .nr-bar */\n.nr-meter {\n  height: 3px;\n  border-radius: 3px;\n  /* 轨道要和卡片背景拉开一点，0% 时也看得出这条线 */\n  background: color-mix(in srgb, var(--nr-ink) 10%, transparent);\n  overflow: hidden;\n}\n.nr-meter > i {\n  display: block;\n  height: 100%;\n  border-radius: 3px;\n  background: var(--nr-accent);\n  transition: width 0.45s var(--nr-ease);\n}\n\n/* 顶部滑动页签 */\n.nr-tabs {\n  position: relative;\n  display: flex;\n  gap: 2px;\n  padding: 0 1px;\n  border-bottom: 1px solid var(--nr-line);\n  margin-bottom: 14px;\n}\n.nr-tab {\n  appearance: none;\n  border: 0;\n  background: none;\n  padding: 9px 11px 10px;\n  font-size: 13px;\n  font-weight: 500;\n  color: var(--nr-ink-2);\n  cursor: pointer;\n  border-radius: 9px 9px 0 0;\n  transition: color 0.18s var(--nr-ease), background 0.18s var(--nr-ease);\n}\n.nr-tab:hover {\n  color: var(--nr-ink);\n  background: color-mix(in srgb, var(--nr-ink) 4%, transparent);\n}\n.nr-tab[aria-selected='true'] {\n  color: var(--nr-ink);\n  font-weight: 600;\n}\n.nr-tab-indicator {\n  position: absolute;\n  bottom: -1px;\n  left: 0;\n  height: 2px;\n  border-radius: 2px;\n  background: var(--nr-ink);\n  transition: transform 0.3s var(--nr-ease), width 0.3s var(--nr-ease);\n}\n\n/* 页签内容左右滑动 */\n.nr-pane {\n  animation: nr-pane-in 0.26s var(--nr-ease);\n}\n@keyframes nr-pane-in {\n  from {\n    opacity: 0;\n    transform: translateY(4px);\n  }\n  to {\n    opacity: 1;\n    transform: none;\n  }\n}\n\n/* 卡片与设置行 */\n.nr-card {\n  border: 1px solid var(--nr-line);\n  border-radius: var(--nr-r);\n  background: var(--nr-bg);\n  overflow: hidden;\n}\n.nr-card + .nr-card {\n  margin-top: 12px;\n}\n.nr-row {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 12px 15px;\n}\n.nr-row + .nr-row {\n  border-top: 1px solid var(--nr-line);\n}\n.nr-row-main {\n  flex: 1;\n  min-width: 0;\n}\n.nr-row-title {\n  font-size: 13.5px;\n  font-weight: 600;\n  letter-spacing: -0.005em;\n}\n.nr-row-desc {\n  margin-top: 2px;\n  font-size: 12px;\n  line-height: 1.5;\n  color: var(--nr-ink-2);\n}\n.nr-row-side {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex: none;\n}\n.nr-section-label {\n  padding: 0 2px 7px;\n  font-size: 11.5px;\n  font-weight: 500;\n  letter-spacing: 0.03em;\n  color: var(--nr-ink-2);\n}\n.nr-section + .nr-section {\n  margin-top: 14px;\n}\n\n/* 弹性开关 */\n.nr-switch {\n  position: relative;\n  width: 38px;\n  height: 22px;\n  flex: none;\n  padding: 0;\n  border: 1px solid var(--nr-line-2);\n  border-radius: 999px;\n  background: var(--nr-bg-2);\n  cursor: pointer;\n  transition: background 0.24s var(--nr-ease), border-color 0.24s var(--nr-ease);\n}\n.nr-switch::after {\n  content: '';\n  position: absolute;\n  top: 2px;\n  left: 2px;\n  width: 16px;\n  height: 16px;\n  border-radius: 999px;\n  background: #fff;\n  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.26);\n  transition: transform 0.26s var(--nr-spring);\n}\n.nr-switch[data-on='true'] {\n  background: var(--nr-accent);\n  border-color: transparent;\n}\n.nr-switch[data-on='true']::after {\n  transform: translateX(16px);\n}\n\n/* 分段控件 */\n.nr-seg {\n  display: inline-flex;\n  gap: 2px;\n  padding: 2px;\n  border: 1px solid var(--nr-line);\n  border-radius: 10px;\n  background: var(--nr-bg-2);\n}\n.nr-seg button {\n  appearance: none;\n  border: 0;\n  background: none;\n  padding: 4px 10px;\n  border-radius: 8px;\n  font-size: 12.5px;\n  color: var(--nr-ink-2);\n  cursor: pointer;\n  white-space: nowrap;\n  transition: color 0.16s var(--nr-ease), background 0.16s var(--nr-ease);\n}\n.nr-seg button:hover {\n  color: var(--nr-ink);\n}\n.nr-seg button[data-on='true'] {\n  background: var(--nr-bg);\n  color: var(--nr-ink);\n  font-weight: 600;\n  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.1);\n}\n\n/* 按钮 */\n.nr-btn {\n  appearance: none;\n  padding: 5px 11px;\n  border: 1px solid var(--nr-line-2);\n  border-radius: 9px;\n  background: var(--nr-bg);\n  color: var(--nr-ink);\n  font-size: 12.5px;\n  font-weight: 500;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background 0.16s var(--nr-ease), border-color 0.16s var(--nr-ease),\n    transform 0.12s var(--nr-ease), color 0.16s var(--nr-ease);\n}\n.nr-btn:hover {\n  background: var(--nr-bg-2);\n}\n.nr-btn:active {\n  transform: scale(0.97);\n}\n.nr-btn[data-tone='primary'] {\n  background: var(--nr-accent);\n  border-color: transparent;\n  color: #fff;\n}\n.nr-btn[data-tone='primary']:hover {\n  filter: brightness(1.06);\n}\n.nr-btn[data-tone='ghost'] {\n  border-color: transparent;\n  background: transparent;\n  color: var(--nr-ink-2);\n}\n.nr-btn[data-tone='ghost']:hover {\n  background: var(--nr-bg-2);\n  color: var(--nr-ink);\n}\n.nr-btn[data-tone='danger'] {\n  color: var(--nr-err);\n  border-color: color-mix(in srgb, var(--nr-err) 34%, transparent);\n}\n.nr-btn[data-tone='danger']:hover {\n  background: color-mix(in srgb, var(--nr-err) 8%, transparent);\n}\n.nr-btn[disabled] {\n  opacity: 0.5;\n  cursor: default;\n}\n\n/* 区域多选 */\n.nr-grid {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n}\n.nr-grid[data-align='end'] {\n  justify-content: flex-end;\n}\n.nr-chip-btn {\n  appearance: none;\n  padding: 4px 10px;\n  border: 1px solid var(--nr-line);\n  border-radius: 999px;\n  background: transparent;\n  color: var(--nr-ink-2);\n  font-size: 12px;\n  cursor: pointer;\n  transition: all 0.16s var(--nr-ease);\n}\n.nr-chip-btn:hover {\n  border-color: var(--nr-line-2);\n  color: var(--nr-ink);\n}\n.nr-chip-btn[data-on='true'] {\n  border-color: color-mix(in srgb, var(--nr-accent) 45%, transparent);\n  background: color-mix(in srgb, var(--nr-accent) 9%, transparent);\n  color: var(--nr-accent);\n  font-weight: 600;\n}\n\n/* 拖入导入 */\n.nr-drop {\n  display: grid;\n  justify-items: center;\n  gap: 3px;\n  padding: 20px 16px;\n  border: 1px dashed var(--nr-line-2);\n  border-radius: var(--nr-r);\n  color: var(--nr-ink-2);\n  font-size: 13px;\n  text-align: center;\n  cursor: pointer;\n  transition: border-color 0.18s var(--nr-ease), background 0.18s var(--nr-ease),\n    color 0.18s var(--nr-ease);\n}\n.nr-drop:hover,\n.nr-drop[data-over='true'] {\n  border-color: var(--nr-accent);\n  background: color-mix(in srgb, var(--nr-accent) 5%, transparent);\n  color: var(--nr-ink);\n}\n.nr-drop small {\n  font-size: 11.5px;\n  color: var(--nr-ink-2);\n  letter-spacing: 0.02em;\n}\n.nr-drop[data-busy='true'] {\n  pointer-events: none;\n  opacity: 0.6;\n}\n\n/* 书架 */\n.nr-book {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 11px 14px 11px 15px;\n  transition: background 0.16s var(--nr-ease);\n}\n.nr-book + .nr-book {\n  border-top: 1px solid var(--nr-line);\n}\n.nr-book:hover {\n  background: color-mix(in srgb, var(--nr-ink) 2.5%, transparent);\n}\n.nr-book[data-current='true'] {\n  background: color-mix(in srgb, var(--nr-accent) 5%, transparent);\n}\n.nr-book-main {\n  flex: 1;\n  min-width: 0;\n  display: grid;\n  gap: 4px;\n  cursor: pointer;\n  text-align: left;\n  appearance: none;\n  border: 0;\n  background: none;\n  padding: 0;\n  color: inherit;\n  font: inherit;\n}\n/* 书行里的进度条限宽，通栏会被当成分隔线 */\n.nr-book-main .nr-meter {\n  width: 132px;\n}\n.nr-book-head {\n  display: flex;\n  align-items: baseline;\n  gap: 7px;\n  min-width: 0;\n}\n.nr-book-title {\n  font-size: 13.5px;\n  font-weight: 600;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.nr-book-meta {\n  font-size: 11.5px;\n  color: var(--nr-ink-2);\n  margin-left: auto;\n  white-space: nowrap;\n}\n.nr-tag {\n  flex: none;\n  padding: 1px 5px;\n  border-radius: 5px;\n  background: var(--nr-bg-2);\n  color: var(--nr-ink-2);\n  font-size: 10px;\n  font-weight: 600;\n  letter-spacing: 0.05em;\n  text-transform: uppercase;\n}\n.nr-tag[data-tone='live'] {\n  color: var(--nr-accent);\n  background: color-mix(in srgb, var(--nr-accent) 11%, transparent);\n}\n.nr-book-actions {\n  display: flex;\n  gap: 2px;\n  flex: none;\n  opacity: 0;\n  transition: opacity 0.16s var(--nr-ease);\n}\n.nr-book:hover .nr-book-actions,\n.nr-book:focus-within .nr-book-actions,\n.nr-book[data-open='true'] .nr-book-actions {\n  opacity: 1;\n}\n\n/* 目录抽屉 */\n.nr-toc {\n  border-top: 1px solid var(--nr-line);\n  background: color-mix(in srgb, var(--nr-ink) 2%, transparent);\n  max-height: 244px;\n  overflow: auto;\n  animation: nr-toc-in 0.22s var(--nr-ease);\n}\n@keyframes nr-toc-in {\n  from {\n    opacity: 0;\n  }\n  to {\n    opacity: 1;\n  }\n}\n.nr-toc button {\n  display: grid;\n  grid-template-columns: 34px 1fr;\n  align-items: baseline;\n  gap: 8px;\n  width: 100%;\n  padding: 7px 15px;\n  border: 0;\n  background: none;\n  color: var(--nr-ink-2);\n  font-size: 12.5px;\n  text-align: left;\n  cursor: pointer;\n}\n.nr-toc button:hover {\n  background: color-mix(in srgb, var(--nr-ink) 4%, transparent);\n  color: var(--nr-ink);\n}\n.nr-toc button[data-on='true'] {\n  color: var(--nr-ink);\n  font-weight: 600;\n}\n.nr-toc-idx {\n  font-size: 10.5px;\n  color: var(--nr-ink-2);\n  font-variant-numeric: tabular-nums;\n}\n\n/* 排版预览 */\n.nr-preview {\n  padding: 15px 16px;\n  border: 1px solid var(--nr-line);\n  border-radius: var(--nr-r);\n  background: var(--nr-bg-2);\n}\n.nr-preview-text {\n  margin: 0;\n  white-space: pre-wrap;\n  color: var(--nr-ink);\n  letter-spacing: 0.01em;\n}\n\n/* 滑杆 */\n.nr-range {\n  width: 100%;\n  accent-color: var(--nr-accent);\n}\n.nr-range-val {\n  font-size: 12px;\n  color: var(--nr-ink-2);\n  font-variant-numeric: tabular-nums;\n  min-width: 38px;\n  text-align: right;\n}\n\n/* 空态与提示 */\n.nr-empty {\n  padding: 22px 16px;\n  text-align: center;\n  font-size: 12.5px;\n  color: var(--nr-ink-2);\n}\n.nr-alert {\n  margin-bottom: 12px;\n  padding: 9px 12px;\n  border-radius: 10px;\n  font-size: 12.5px;\n  color: var(--nr-err);\n  background: color-mix(in srgb, var(--nr-err) 8%, transparent);\n}\n.nr-note {\n  padding: 0 2px;\n  font-size: 11.5px;\n  line-height: 1.6;\n  color: var(--nr-ink-2);\n}\n.nr-note code {\n  font-family: ui-monospace, 'SF Mono', Menlo, monospace;\n  font-size: 11px;\n  padding: 1px 4px;\n  border-radius: 4px;\n  background: var(--nr-bg-2);\n}\n\n/* 开关行禁用态 */\n.nr-row[data-disabled='true'] {\n  opacity: 0.45;\n  pointer-events: none;\n}\n\n@media (max-width: 420px) {\n  .nr-row {\n    padding: 11px 12px;\n  }\n  .nr-book {\n    padding: 10px 12px;\n  }\n  .nr-book-meta {\n    display: none;\n  }\n}\n\n/* 堆叠行（标题在上，控件在下） */\n.nr-row[data-stack='true'] {\n  display: grid;\n  gap: 9px;\n  align-items: stretch;\n}\n.nr-row-side[data-grow='true'] {\n  flex: 1;\n  min-width: 0;\n}\n\n/* 单行输入 */\n.nr-input {\n  width: 168px;\n  padding: 4px 9px;\n  border: 1px solid var(--nr-line-2);\n  border-radius: 8px;\n  background: var(--nr-bg);\n  color: var(--nr-ink);\n  font-family: ui-monospace, 'SF Mono', Menlo, monospace;\n  font-size: 12px;\n  transition: border-color 0.16s var(--nr-ease), box-shadow 0.16s var(--nr-ease);\n}\n.nr-input:focus {\n  outline: none;\n  border-color: var(--nr-accent);\n  box-shadow: 0 0 0 3px color-mix(in srgb, var(--nr-accent) 16%, transparent);\n}\n";

// src/client/styles/stealth.css
var stealth_default = "/* 翻页只替换可见栏，正文长短不参与外框和操作区的尺寸计算。 */\n\n.nr-block {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n  container-type: inline-size;\n  margin: 8px 0 4px;\n  border: 1px solid var(--nr-line);\n  border-radius: 12px;\n  background: var(--nr-bg);\n  overflow: visible;\n  font-family: var(--nr-font, Georgia, 'Songti SC', 'Noto Serif CJK SC', serif);\n  animation: nr-block-in 0.26s var(--nr-ease);\n}\n\n@keyframes nr-block-in {\n  from {\n    opacity: 0;\n  }\n  to {\n    opacity: 1;\n  }\n}\n\n.nr-block[data-hidden='true'] {\n  display: none;\n}\n\n/* 老板键：整页瞬隐，原生内容不动 */\nhtml.nr-boss-hide .nr-block,\nhtml.nr-boss-hide .nr-pill,\nhtml.nr-boss-hide .nr-panel {\n  display: none !important;\n}\n\n/* 三种模式复用同一组按钮，无头模式放在正文下方，隐藏时仍占位。 */\n.nr-bar {\n  position: relative;\n  flex: none;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  height: 38px;\n  padding: 0 6px 0 11px;\n  background: var(--nr-bg);\n  border-bottom: 1px solid var(--nr-line);\n  border-radius: 11px 11px 0 0;\n  font-family: -apple-system, 'PingFang SC', 'Segoe UI', sans-serif;\n  user-select: none;\n}\n\n.nr-block[data-disguise='bare'] .nr-bar {\n  order: 1;\n  justify-content: flex-end;\n  border: 0;\n  background: transparent;\n  padding: 0 8px 4px;\n  opacity: 0;\n  transition: opacity 0.14s var(--nr-ease);\n}\n.nr-block[data-disguise='bare'] :is(.nr-mark, .nr-label, .nr-count, .nr-bar-progress) {\n  display: none;\n}\n.nr-block[data-disguise='bare']:is(:hover, :focus-visible, :has(:focus-visible)) .nr-bar,\n.nr-block[data-disguise='bare'] .nr-bar:has(.nr-toast[data-show='true']) {\n  opacity: 1;\n}\n\n.nr-mark {\n  flex: none;\n  width: 12px;\n  height: 12px;\n  color: var(--nr-ink-2);\n  opacity: 0.75;\n}\n.nr-mark svg {\n  display: block;\n  width: 12px;\n  height: 12px;\n}\n\n.nr-label {\n  min-width: 0;\n  display: flex;\n  align-items: baseline;\n  gap: 6px;\n  color: var(--nr-ink);\n  font-size: 11.5px;\n  font-weight: 600;\n  letter-spacing: 0.01em;\n  white-space: nowrap;\n  overflow: hidden;\n}\n.nr-label .nr-chapter {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  font-weight: 400;\n  color: var(--nr-ink-2);\n}\n.nr-label .nr-sep {\n  color: var(--nr-ink-2);\n  opacity: 0.6;\n}\n\n.nr-block[data-disguise='log'] .nr-bar {\n  background: color-mix(in srgb, var(--nr-ink) 3%, var(--nr-bg));\n}\n.nr-block[data-disguise='log'] .nr-label {\n  font-family: ui-monospace, 'SF Mono', Menlo, monospace;\n  font-size: 11px;\n  font-weight: 500;\n  color: var(--nr-ink-2);\n  letter-spacing: 0;\n}\n.nr-block[data-disguise='log'] .nr-chapter {\n  font-family: inherit;\n}\n\n.nr-count {\n  margin-left: auto;\n  flex: none;\n  color: var(--nr-ink-2);\n  font-size: 10.5px;\n  font-variant-numeric: tabular-nums;\n  letter-spacing: 0.02em;\n}\n.nr-page {\n  flex: none;\n  color: var(--nr-ink-2);\n  font-size: 11px;\n  white-space: nowrap;\n}\n.nr-page:empty { display: none; }\n.nr-block:not([data-disguise='bare']) .nr-page {\n  border-left: 1px solid var(--nr-line-2);\n  padding-left: 8px;\n}\n\n.nr-tools {\n  flex: none;\n  display: flex;\n  align-items: center;\n  gap: 1px;\n}\n.nr-block .nr-tools { gap: 3px; }\n.nr-block .nr-ic {\n  width: 34px;\n  height: 32px;\n  touch-action: manipulation;\n  transition: background 0.14s var(--nr-ease), color 0.14s var(--nr-ease);\n}\n.nr-block .nr-ic svg { width: 16px; height: 16px; }\n.nr-block .nr-ic:last-child {\n  margin-left: 6px;\n  width: 28px;\n}\n.nr-block .nr-ic:active { transform: none; }\n.nr-block .nr-ic:enabled:active { background: var(--nr-line-2); }\n.nr-block .nr-ic:disabled {\n  background: transparent;\n  color: var(--nr-ink-2);\n  opacity: 0.5;\n}\n.nr-block[aria-busy='true'] .nr-ic:disabled { cursor: progress; }\n\n@media (hover: none), (pointer: coarse) {\n  .nr-block[data-disguise='bare'] .nr-bar { opacity: 1; }\n  .nr-block .nr-bar { height: 50px; }\n  .nr-block .nr-ic, .nr-block .nr-ic:last-child { width: 44px; height: 44px; }\n}\n\n.nr-ic {\n  appearance: none;\n  display: grid;\n  place-items: center;\n  width: 22px;\n  height: 22px;\n  padding: 0;\n  border: 0;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--nr-ink-2);\n  cursor: pointer;\n  transition: background 0.14s var(--nr-ease), color 0.14s var(--nr-ease),\n    transform 0.12s var(--nr-ease);\n}\n.nr-ic:hover {\n  background: var(--nr-bg-2);\n  color: var(--nr-ink);\n}\n.nr-ic:active {\n  transform: scale(0.92);\n}\n.nr-ic[disabled] {\n  opacity: 0.32;\n  cursor: default;\n}\n.nr-ic svg {\n  width: 13px;\n  height: 13px;\n  display: block;\n}\n\n/* 顶栏底部细进度 */\n.nr-bar-progress {\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: -1px;\n  height: 1.5px;\n  background: transparent;\n  overflow: hidden;\n  border-radius: 2px;\n}\n.nr-bar-progress > i {\n  display: block;\n  height: 100%;\n  background: var(--nr-accent);\n  opacity: 0.55;\n  transition: width 0.45s var(--nr-ease);\n}\n\n/* 一栏是一整页。clip 不会截走会话的滚轮，也不允许焦点把邻页滚进来。 */\n.nr-body {\n  position: relative;\n  flex: none;\n  margin: 14px 16px 16px;\n  font-size: var(--nr-fs, 13.5px);\n  line-height: var(--nr-lh, 1.85);\n  height: clamp(2lh, calc(var(--nr-rows, 11) * 1lh + 1px), 50svh);\n  overflow: clip;\n  contain: inline-size;\n}\n.nr-block[data-disguise='bare'] .nr-body { margin-bottom: 4px; }\n.nr-block .nr-text {\n  height: 100%;\n  column-count: 1;\n  column-gap: 32px;\n  column-fill: auto;\n  orphans: 1;\n  widows: 1;\n  direction: ltr;\n  font: inherit;\n}\n.nr-text {\n  margin: 0;\n  white-space: pre-wrap;\n  word-break: break-word;\n  letter-spacing: 0.012em;\n  color: var(--nr-ink);\n}\n.nr-text[data-empty='true'] {\n  display: grid;\n  gap: 8px;\n  color: var(--nr-ink-2);\n  font-family: -apple-system, 'PingFang SC', 'Segoe UI', sans-serif;\n  font-size: 12.5px;\n}\n\n/* 骨架 */\n.nr-skeleton {\n  display: grid;\n  gap: 7px;\n}\n.nr-skeleton span {\n  height: 9px;\n  border-radius: 5px;\n  background: linear-gradient(\n    90deg,\n    var(--nr-bg-2) 0%,\n    color-mix(in srgb, var(--nr-ink) 8%, transparent) 40%,\n    var(--nr-bg-2) 80%\n  );\n  background-size: 220% 100%;\n  animation: nr-shimmer 1.15s linear infinite;\n}\n.nr-skeleton span:nth-child(2) {\n  width: 92%;\n}\n.nr-skeleton span:nth-child(3) {\n  width: 74%;\n}\n@keyframes nr-shimmer {\n  from {\n    background-position: 120% 0;\n  }\n  to {\n    background-position: -120% 0;\n  }\n}\n\n/* 出错时只替换左边的提示，正文和翻页区都不动。 */\n.nr-toast {\n  display: none;\n  min-width: 0;\n  margin-right: auto;\n  overflow: hidden;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n  color: var(--nr-err);\n  font-size: 12px;\n}\n.nr-toast[data-show='true'] { display: block; }\n.nr-toast[data-show='true'] ~ :is(.nr-mark, .nr-label, .nr-count) { display: none; }\n\n@container (max-width: 300px) {\n  .nr-block .nr-bar { gap: 4px; padding-inline: 4px; }\n  .nr-block .nr-mark, .nr-block .nr-count { display: none; }\n  .nr-block .nr-label { margin-right: auto; }\n}\n";

// src/client/styles/shell.css
var shell_default = "/* 可选的输入框入口与浮层 */\n\n.nr-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  height: 22px;\n  padding: 0 8px;\n  border: 1px solid var(--nr-line);\n  border-radius: 999px;\n  background: transparent;\n  color: var(--nr-ink-2);\n  font-size: 11.5px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: color 0.16s var(--nr-ease), background 0.16s var(--nr-ease),\n    border-color 0.16s var(--nr-ease);\n}\n.nr-pill:hover {\n  color: var(--nr-ink);\n  background: var(--nr-bg-2);\n  border-color: var(--nr-line-2);\n}\n.nr-pill svg {\n  width: 12px;\n  height: 12px;\n  display: block;\n}\n.nr-pill[data-open='true'] {\n  color: var(--nr-ink);\n  border-color: color-mix(in srgb, var(--nr-ink) 20%, transparent);\n}\n\n.nr-panel {\n  position: fixed;\n  z-index: 2147483000;\n  /* 浮层挂在 overlay 层上，那一层通常是 pointer-events: none */\n  pointer-events: auto;\n  width: min(440px, calc(100vw - 20px));\n  max-height: min(70vh, 620px);\n  display: flex;\n  flex-direction: column;\n  border: 1px solid var(--nr-line-2);\n  border-radius: 16px;\n  background: var(--nr-bg-base);\n  box-shadow: 0 20px 56px rgba(17, 22, 31, 0.22), 0 2px 8px rgba(17, 22, 31, 0.08);\n  overflow: hidden;\n  animation: nr-panel-in 0.22s var(--nr-ease);\n}\n@keyframes nr-panel-in {\n  from {\n    opacity: 0;\n    transform: translateY(6px) scale(0.99);\n  }\n  to {\n    opacity: 1;\n    transform: none;\n  }\n}\n\n.nr-panel-head {\n  flex: none;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  height: 40px;\n  padding: 0 6px 0 13px;\n  border-bottom: 1px solid var(--nr-line);\n  cursor: move;\n  user-select: none;\n  touch-action: none;\n}\n.nr-panel-title {\n  font-size: 12.5px;\n  font-weight: 600;\n  letter-spacing: 0.01em;\n}\n.nr-panel-head .nr-tools {\n  margin-left: auto;\n}\n\n.nr-panel-body {\n  flex: 1;\n  min-height: 0;\n  overflow: auto;\n  padding: 12px 14px 10px;\n}\n.nr-panel-body .nr-console {\n  padding-bottom: 4px;\n}\n";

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
var import_react5 = __toESM(require("react"), 1);

// src/client/console/ui.jsx
var import_react4 = __toESM(require("react"), 1);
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
  return /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-seg", role: "radiogroup", "aria-label": label }, options.map((option) => /* @__PURE__ */ import_react4.default.createElement(
    "button",
    {
      key: option.value,
      type: "button",
      role: "radio",
      "aria-checked": value === option.value,
      "data-on": value === option.value ? "true" : "false",
      onClick: () => onChange(option.value)
    },
    option.label
  )));
}
function Row({ title, desc, children, disabled }) {
  return /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-row", "data-disabled": disabled ? "true" : "false" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-row-main" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-row-title" }, title), desc ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-row-desc" }, desc) : null), children ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-row-side" }, children) : null);
}
function Card({ children }) {
  return /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-card" }, children);
}
function Btn({ children, onClick, tone, disabled, title }) {
  return /* @__PURE__ */ import_react4.default.createElement("button", { type: "button", className: "nr-btn", "data-tone": tone, onClick, disabled, title }, children);
}
function Tabs({ value, items, onChange }) {
  const listRef = (0, import_react4.useRef)(null);
  const refs = (0, import_react4.useRef)([]);
  const [indicator, setIndicator] = (0, import_react4.useState)({ left: 0, width: 0, ready: false });
  const labels = items.map((item) => item.label).join("\0");
  const measure = () => {
    const index = items.findIndex((item) => item.value === value);
    const node = refs.current[index];
    const host = listRef.current;
    if (!node || !host) return;
    const box = node.getBoundingClientRect();
    const base = host.getBoundingClientRect();
    setIndicator({ left: box.left - base.left, width: box.width, ready: true });
  };
  (0, import_react4.useLayoutEffect)(measure, [value, labels]);
  (0, import_react4.useEffect)(() => {
    window.addEventListener("resize", measure);
    const observer = new ResizeObserver(measure);
    if (listRef.current) observer.observe(listRef.current);
    for (const node of refs.current) if (node) observer.observe(node);
    document.fonts?.ready.then(measure).catch(() => {
    });
    return () => {
      window.removeEventListener("resize", measure);
      observer.disconnect();
    };
  }, [labels]);
  return /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-tabs", role: "tablist", ref: listRef }, items.map((item, index) => /* @__PURE__ */ import_react4.default.createElement(
    "button",
    {
      key: item.value,
      ref: (node) => {
        refs.current[index] = node;
      },
      type: "button",
      role: "tab",
      className: "nr-tab",
      "aria-selected": value === item.value ? "true" : "false",
      onClick: () => onChange(item.value)
    },
    item.label
  )), /* @__PURE__ */ import_react4.default.createElement(
    "span",
    {
      className: "nr-tab-indicator",
      "aria-hidden": "true",
      style: {
        width: `${indicator.width}px`,
        transform: `translateX(${indicator.left}px)`,
        opacity: indicator.ready ? 1 : 0
      }
    }
  ));
}
function Bar({ percent }) {
  return /* @__PURE__ */ import_react4.default.createElement("div", { className: "nr-meter" }, /* @__PURE__ */ import_react4.default.createElement("i", { style: { width: `${Math.min(100, Math.max(0, percent))}%` } }));
}

// src/client/console/LibraryTab.jsx
function percentOf(book, progress, density) {
  const total = book.counts?.[density] || progress?.total || 0;
  const index = progress?.index ?? book.progress?.index ?? 0;
  if (total <= 1) return index > 0 ? 100 : 0;
  return Math.min(100, index / (total - 1) * 100);
}
function LibraryTab({ t: t2 }) {
  const state = useStore();
  const density = state.settings.density;
  const inputRef = (0, import_react5.useRef)(null);
  const [busy, setBusy] = (0, import_react5.useState)(false);
  const [over, setOver] = (0, import_react5.useState)(false);
  const [error, setError] = (0, import_react5.useState)("");
  const [openId, setOpenId] = (0, import_react5.useState)("");
  const [confirmId, setConfirmId] = (0, import_react5.useState)("");
  const [toc, setToc] = (0, import_react5.useState)({ id: "", items: [] });
  const importFiles = async (files) => {
    const list = Array.from(files || []);
    if (!list.length) return;
    setBusy(true);
    setError("");
    try {
      let last = null;
      for (const file of list) last = await store.importFile(file);
      if (last?.id) await store.select(last.id);
    } catch (cause) {
      setError(cause.message || t2("library.import.fail"));
    } finally {
      setBusy(false);
    }
  };
  const openToc = async (book) => {
    if (openId === book.id) {
      setOpenId("");
      return;
    }
    setOpenId(book.id);
    setToc({ id: book.id, items: [] });
    try {
      const data = await api.outline(book.id, density);
      setToc({ id: book.id, items: data.chapters || [] });
    } catch (cause) {
      setError(cause.message || t2("library.toc.fail"));
    }
  };
  const jump = async (book, index) => {
    try {
      await store.select(book.id);
      await store.jump(index);
      setOpenId("");
    } catch (cause) {
      setError(cause.message || t2("library.toc.fail"));
    }
  };
  const remove = async (book) => {
    if (confirmId !== book.id) {
      setConfirmId(book.id);
      return;
    }
    setConfirmId("");
    try {
      await store.remove(book.id);
      if (openId === book.id) setOpenId("");
    } catch (cause) {
      setError(cause.message || t2("library.delete.fail"));
    }
  };
  return /* @__PURE__ */ import_react5.default.createElement("div", { className: "nr-pane" }, error ? /* @__PURE__ */ import_react5.default.createElement("div", { className: "nr-alert" }, error) : null, /* @__PURE__ */ import_react5.default.createElement(
    "div",
    {
      className: "nr-drop",
      "data-over": over ? "true" : "false",
      "data-busy": busy ? "true" : "false",
      role: "button",
      tabIndex: 0,
      onClick: () => inputRef.current?.click(),
      onKeyDown: (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          inputRef.current?.click();
        }
      },
      onDragOver: (event) => {
        event.preventDefault();
        setOver(true);
      },
      onDragLeave: () => setOver(false),
      onDrop: (event) => {
        event.preventDefault();
        setOver(false);
        importFiles(event.dataTransfer?.files);
      }
    },
    /* @__PURE__ */ import_react5.default.createElement("span", null, busy ? t2("library.importing") : t2("library.import")),
    /* @__PURE__ */ import_react5.default.createElement("small", null, t2("library.import.hint")),
    /* @__PURE__ */ import_react5.default.createElement(
      "input",
      {
        ref: inputRef,
        type: "file",
        accept: ".txt,.md,.markdown,.epub",
        multiple: true,
        hidden: true,
        onChange: (event) => {
          importFiles(event.target.files);
          event.target.value = "";
        }
      }
    )
  ), /* @__PURE__ */ import_react5.default.createElement("div", { style: { height: 10 } }), /* @__PURE__ */ import_react5.default.createElement(Card, null, state.books.length === 0 ? /* @__PURE__ */ import_react5.default.createElement("div", { className: "nr-empty" }, t2("library.empty")) : state.books.map((book) => {
    const progress = state.progress?.[book.id];
    const percent = percentOf(book, progress, density);
    const total = book.counts?.[density] || progress?.total || 0;
    const index = progress?.index ?? book.progress?.index ?? 0;
    const current = state.currentBookId === book.id;
    const open2 = openId === book.id;
    return /* @__PURE__ */ import_react5.default.createElement(import_react5.default.Fragment, { key: book.id }, /* @__PURE__ */ import_react5.default.createElement("div", { className: "nr-book", "data-current": current ? "true" : "false", "data-open": open2 ? "true" : "false" }, /* @__PURE__ */ import_react5.default.createElement("button", { type: "button", className: "nr-book-main", onClick: () => store.select(book.id) }, /* @__PURE__ */ import_react5.default.createElement("div", { className: "nr-book-head" }, /* @__PURE__ */ import_react5.default.createElement("span", { className: "nr-book-title" }, book.title), current ? /* @__PURE__ */ import_react5.default.createElement("span", { className: "nr-tag", "data-tone": "live" }, t2("library.current")) : null, /* @__PURE__ */ import_react5.default.createElement("span", { className: "nr-book-meta nr-num" }, total > 0 ? `${Math.min(index + 1, total)}/${total} · ${Math.round(percent)}%` : `${Math.round(book.bytes / 1024)} KB`)), /* @__PURE__ */ import_react5.default.createElement(Bar, { percent })), /* @__PURE__ */ import_react5.default.createElement("div", { className: "nr-book-actions" }, /* @__PURE__ */ import_react5.default.createElement(Btn, { tone: "ghost", onClick: () => openToc(book) }, t2("library.toc")), /* @__PURE__ */ import_react5.default.createElement(Btn, { tone: confirmId === book.id ? "danger" : "ghost", onClick: () => remove(book) }, confirmId === book.id ? t2("library.delete.confirm") : t2("library.delete")))), open2 ? /* @__PURE__ */ import_react5.default.createElement("div", { className: "nr-toc" }, toc.items.length === 0 ? /* @__PURE__ */ import_react5.default.createElement("div", { className: "nr-empty" }, t2("library.loading")) : toc.items.map((chapter, i) => {
      const on = index >= chapter.index && (i === toc.items.length - 1 || index < toc.items[i + 1].index);
      return /* @__PURE__ */ import_react5.default.createElement(
        "button",
        {
          key: `${chapter.index}-${i}`,
          type: "button",
          "data-on": on ? "true" : "false",
          onClick: () => jump(book, chapter.index)
        },
        /* @__PURE__ */ import_react5.default.createElement("span", { className: "nr-toc-idx nr-num" }, String(i + 1).padStart(2, "0")),
        /* @__PURE__ */ import_react5.default.createElement("span", null, chapter.title)
      );
    })) : null);
  })), state.invalid?.length ? /* @__PURE__ */ import_react5.default.createElement("div", { className: "nr-note", style: { marginTop: 8 } }, t2("library.invalid", { count: state.invalid.length })) : null, /* @__PURE__ */ import_react5.default.createElement("div", { style: { height: 10 } }), /* @__PURE__ */ import_react5.default.createElement("div", { className: "nr-note", style: { display: "flex", alignItems: "center", gap: 8 } }, /* @__PURE__ */ import_react5.default.createElement("span", { style: { minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, state.dir || t2("library.dir")), /* @__PURE__ */ import_react5.default.createElement(Btn, { tone: "ghost", onClick: () => store.refresh() }, t2("library.refresh"))));
}

// src/client/console/StealthTab.jsx
var import_react6 = __toESM(require("react"), 1);
function StealthTab({ t: t2 }) {
  const { settings } = useStore();
  const [label, setLabel] = (0, import_react6.useState)(settings.disguiseLabel);
  const set = (patch) => store.updateSettings(patch);
  const setRegion = (region, on) => set({ regions: { ...settings.regions, [region]: on } });
  return /* @__PURE__ */ import_react6.default.createElement("div", { className: "nr-pane" }, /* @__PURE__ */ import_react6.default.createElement(Card, null, /* @__PURE__ */ import_react6.default.createElement(Row, { title: t2("stealth.trigger"), desc: t2("stealth.trigger.hint") }, /* @__PURE__ */ import_react6.default.createElement(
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
  )), /* @__PURE__ */ import_react6.default.createElement("div", { className: "nr-row", "data-stack": "true" }, /* @__PURE__ */ import_react6.default.createElement("div", { className: "nr-row-title" }, t2("stealth.regions")), /* @__PURE__ */ import_react6.default.createElement("div", { className: "nr-grid" }, REGIONS.map((region) => /* @__PURE__ */ import_react6.default.createElement(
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
  )))), /* @__PURE__ */ import_react6.default.createElement(Row, { title: t2("stealth.continue") }, /* @__PURE__ */ import_react6.default.createElement(
    Switch,
    {
      on: settings.continueOnReopen,
      label: t2("stealth.continue"),
      onChange: (value) => set({ continueOnReopen: value })
    }
  ))), /* @__PURE__ */ import_react6.default.createElement(Card, null, /* @__PURE__ */ import_react6.default.createElement(Row, { title: t2("stealth.disguise"), desc: t2("stealth.disguise.hint") }, /* @__PURE__ */ import_react6.default.createElement(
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
  )), settings.disguise === "log" ? /* @__PURE__ */ import_react6.default.createElement(Row, { title: t2("stealth.disguiseLabel") }, /* @__PURE__ */ import_react6.default.createElement(
    "input",
    {
      className: "nr-input",
      value: label,
      maxLength: 24,
      "aria-label": t2("stealth.disguiseLabel"),
      onChange: (event) => setLabel(event.target.value),
      onBlur: () => set({ disguiseLabel: label.trim() || "trace.log" }),
      onKeyDown: (event) => {
        if (event.key === "Enter") event.currentTarget.blur();
      }
    }
  )) : null), /* @__PURE__ */ import_react6.default.createElement(Card, null, /* @__PURE__ */ import_react6.default.createElement(Row, { title: t2("stealth.enabled") }, /* @__PURE__ */ import_react6.default.createElement(Switch, { on: settings.enabled, label: t2("stealth.enabled"), onChange: (value) => set({ enabled: value }) })), /* @__PURE__ */ import_react6.default.createElement(Row, { title: t2("stealth.bossKey"), desc: t2("stealth.bossKey.hint") }, /* @__PURE__ */ import_react6.default.createElement(Switch, { on: settings.bossKey, label: t2("stealth.bossKey"), onChange: (value) => set({ bossKey: value }) })), /* @__PURE__ */ import_react6.default.createElement(Row, { title: t2("stealth.hideOnBlur") }, /* @__PURE__ */ import_react6.default.createElement(Switch, { on: settings.hideOnBlur, label: t2("stealth.hideOnBlur"), onChange: (value) => set({ hideOnBlur: value }) })), /* @__PURE__ */ import_react6.default.createElement(Row, { title: t2("stealth.dock") }, /* @__PURE__ */ import_react6.default.createElement(Switch, { on: settings.showDockPill, label: t2("stealth.dock"), onChange: (value) => set({ showDockPill: value }) }))));
}

// src/client/console/StyleTab.jsx
var import_react7 = __toESM(require("react"), 1);

// src/shared/fonts.js
var FONT_STACKS = {
  serif: '"Songti SC", SimSun, "Noto Serif CJK SC", "Source Han Serif SC", Georgia, serif',
  sans: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", system-ui, sans-serif',
  kai: '"Kaiti SC", STKaiti, KaiTi, "AR PL UKai CN", serif',
  fangsong: 'STFangsong, FangSong, "FangSong_GB2312", "Songti SC", serif',
  mono: 'ui-monospace, "SF Mono", Menlo, monospace'
};
function fontStack({ fontFamily, customFont }) {
  if (fontFamily === "custom" && customFont?.trim()) {
    return `${JSON.stringify(customFont.trim())}, ${FONT_STACKS.serif}`;
  }
  return FONT_STACKS[fontFamily] || FONT_STACKS.serif;
}

// src/client/console/StyleTab.jsx
function StyleTab({ t: t2 }) {
  const { settings } = useStore();
  const [note, setNote] = (0, import_react7.useState)("");
  const [custom, setCustom] = (0, import_react7.useState)(settings.customFont);
  const fileRef = (0, import_react7.useRef)(null);
  const set = (patch) => store.updateSettings(patch);
  const preview = fontStack(
    settings.fontFamily === "custom" ? { ...settings, customFont: custom } : settings
  );
  const exportBackup = async () => {
    try {
      const data = await api.backup(false);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `novel-reader-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1e3);
      setNote(t2("style.export.done"));
    } catch (cause) {
      setNote(cause.message || t2("style.fail"));
    }
  };
  const restoreBackup = async (file) => {
    try {
      const text = await file.text();
      const result = await api.restore(JSON.parse(text));
      await store.load();
      setNote(t2("style.restore.done", { count: result.merged }));
    } catch (cause) {
      setNote(cause.message || t2("style.fail"));
    }
  };
  return /* @__PURE__ */ import_react7.default.createElement("div", { className: "nr-pane" }, /* @__PURE__ */ import_react7.default.createElement(Card, null, /* @__PURE__ */ import_react7.default.createElement(Row, { title: t2("style.density") }, /* @__PURE__ */ import_react7.default.createElement(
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
  )), /* @__PURE__ */ import_react7.default.createElement(Row, { title: t2("style.fontSize") }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "nr-row-side", "data-grow": "true" }, /* @__PURE__ */ import_react7.default.createElement(
    "input",
    {
      className: "nr-range",
      type: "range",
      min: "12",
      max: "18",
      step: "0.5",
      value: settings.fontSize,
      "aria-label": t2("style.fontSize"),
      onChange: (event) => set({ fontSize: Number(event.target.value) })
    }
  ), /* @__PURE__ */ import_react7.default.createElement("span", { className: "nr-range-val nr-num" }, settings.fontSize, "px"))), /* @__PURE__ */ import_react7.default.createElement(Row, { title: t2("style.lineHeight") }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "nr-row-side", "data-grow": "true" }, /* @__PURE__ */ import_react7.default.createElement(
    "input",
    {
      className: "nr-range",
      type: "range",
      min: "1.5",
      max: "2.2",
      step: "0.05",
      value: settings.lineHeight,
      "aria-label": t2("style.lineHeight"),
      onChange: (event) => set({ lineHeight: Number(event.target.value) })
    }
  ), /* @__PURE__ */ import_react7.default.createElement("span", { className: "nr-range-val nr-num" }, settings.lineHeight.toFixed(2)))), /* @__PURE__ */ import_react7.default.createElement(Row, { title: t2("style.fontFamily") }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "nr-grid", "data-align": "end" }, FONT_FAMILIES.map((value) => /* @__PURE__ */ import_react7.default.createElement(
    "button",
    {
      key: value,
      type: "button",
      className: "nr-chip-btn",
      "data-on": settings.fontFamily === value ? "true" : "false",
      "aria-pressed": settings.fontFamily === value,
      onClick: () => set({ fontFamily: value })
    },
    t2(`style.fontFamily.${value}`)
  )))), settings.fontFamily === "custom" ? /* @__PURE__ */ import_react7.default.createElement(Row, { title: t2("style.customFont"), desc: t2("style.customFont.hint") }, /* @__PURE__ */ import_react7.default.createElement(
    "input",
    {
      className: "nr-input",
      value: custom,
      maxLength: 80,
      placeholder: t2("style.customFont.placeholder"),
      "aria-label": t2("style.customFont"),
      onChange: (event) => setCustom(event.target.value),
      onBlur: () => set({ customFont: custom }),
      onKeyDown: (event) => {
        if (event.key === "Enter") event.currentTarget.blur();
      }
    }
  )) : null), /* @__PURE__ */ import_react7.default.createElement("div", { style: { height: 10 } }), /* @__PURE__ */ import_react7.default.createElement("div", { className: "nr-preview" }, /* @__PURE__ */ import_react7.default.createElement(
    "p",
    {
      className: "nr-preview-text",
      style: {
        fontSize: `${settings.fontSize}px`,
        lineHeight: settings.lineHeight,
        fontFamily: preview
      }
    },
    t2("style.preview.sample")
  )), /* @__PURE__ */ import_react7.default.createElement("div", { style: { height: 10 } }), /* @__PURE__ */ import_react7.default.createElement(Card, null, /* @__PURE__ */ import_react7.default.createElement(Row, { title: t2("style.backup"), desc: t2("style.backup.hint") }, /* @__PURE__ */ import_react7.default.createElement(Btn, { onClick: exportBackup }, t2("style.export")), /* @__PURE__ */ import_react7.default.createElement(Btn, { onClick: () => fileRef.current?.click() }, t2("style.restore")), /* @__PURE__ */ import_react7.default.createElement(
    "input",
    {
      ref: fileRef,
      type: "file",
      accept: ".json,application/json",
      hidden: true,
      onChange: (event) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (file) restoreBackup(file);
      }
    }
  ))), note ? /* @__PURE__ */ import_react7.default.createElement("div", { className: "nr-note", style: { marginTop: 8 } }, note) : null);
}

// src/client/console/ConsoleView.jsx
function progressOf(book, entry, density) {
  const total = entry?.total || book?.counts?.[density] || book?.progress?.total || 0;
  const index = entry?.index ?? book?.progress?.index ?? 0;
  const percent = Number.isFinite(entry?.percent) ? entry.percent : total > 1 ? Math.round(index / (total - 1) * 100) : 0;
  return { total, index, percent };
}
function ConsoleView({ t: t2 }) {
  useStyle();
  const state = useStore();
  const [tab, setTab] = (0, import_react8.useState)("library");
  const density = state.settings.density;
  const current = state.books.find((book) => book.id === state.currentBookId);
  const now = current ? progressOf(current, state.progress?.[current.id], density) : null;
  return /* @__PURE__ */ import_react8.default.createElement("div", { className: "nr-console" }, state.error ? /* @__PURE__ */ import_react8.default.createElement("div", { className: "nr-alert" }, state.error) : null, current ? /* @__PURE__ */ import_react8.default.createElement("div", { className: "nr-now" }, /* @__PURE__ */ import_react8.default.createElement("div", { className: "nr-now-top" }, /* @__PURE__ */ import_react8.default.createElement("span", { className: "nr-now-title" }, current.title), /* @__PURE__ */ import_react8.default.createElement("span", { className: "nr-now-meta nr-num" }, now.total > 0 ? `${Math.min(now.index + 1, now.total)}/${now.total} · ${now.percent}%` : "")), /* @__PURE__ */ import_react8.default.createElement(Bar, { percent: now.percent })) : /* @__PURE__ */ import_react8.default.createElement("div", { className: "nr-now", "data-empty": "true" }, /* @__PURE__ */ import_react8.default.createElement("span", { className: "nr-now-hint" }, state.ready ? t2("now.empty") : t2("console.loading"))), /* @__PURE__ */ import_react8.default.createElement(
    Tabs,
    {
      value: tab,
      onChange: setTab,
      items: [
        { value: "library", label: t2("tab.library") },
        { value: "stealth", label: t2("tab.stealth") },
        { value: "style", label: t2("tab.style") }
      ]
    }
  ), /* @__PURE__ */ import_react8.default.createElement("div", { key: tab }, tab === "library" ? /* @__PURE__ */ import_react8.default.createElement(LibraryTab, { t: t2 }) : null, tab === "stealth" ? /* @__PURE__ */ import_react8.default.createElement(StealthTab, { t: t2 }) : null, tab === "style" ? /* @__PURE__ */ import_react8.default.createElement(StyleTab, { t: t2 }) : null));
}
function ConsoleSummary({ t: t2 }) {
  useStyle();
  const state = useStore();
  const current = state.books.find((book) => book.id === state.currentBookId);
  if (!current) return /* @__PURE__ */ import_react8.default.createElement("span", { className: "nr-note" }, t2("summary.empty"));
  const now = progressOf(current, state.progress?.[current.id], state.settings.density);
  return /* @__PURE__ */ import_react8.default.createElement("span", { className: "nr-note nr-num" }, current.title, " · ", now.total > 0 ? `${now.percent}%` : `${Math.round(current.bytes / 1024)} KB`);
}

// src/client/stealth/pages.js
function measurePages(paragraph) {
  const { left, width } = paragraph.getBoundingClientRect();
  if (!width) return null;
  const gap = parseFloat(getComputedStyle(paragraph).columnGap);
  const stride = width + gap;
  const node = paragraph.firstChild;
  const pages = [{ offset: 0, x: 0 }];
  if (!node || paragraph.scrollWidth <= Math.ceil(width)) return pages;
  const range = document.createRange();
  const columnAt = (i) => {
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    const rect = range.getBoundingClientRect();
    return Math.max(0, Math.floor((rect.left - left + gap / 2) / stride));
  };
  const text = node.data;
  const last = columnAt(text.length - 1);
  let start = 0;
  for (let column = 1; column <= last; column++) {
    let low = start, high = text.length - 1;
    while (low < high) {
      const mid = low + high >>> 1;
      if (columnAt(mid) < column) low = mid + 1;
      else high = mid;
    }
    start = low;
    const leading = text.slice(start).search(/\S/);
    if (leading < 0) break;
    const first = start + leading;
    column = Math.max(column, columnAt(first));
    pages.push({ offset: first, x: column * stride });
  }
  return pages;
}

// src/client/stealth/ReadingBlock.js
var bookmark;
function samePassage(a, b) {
  return a && a.bookId === b.bookId && a.density === b.density && a.index === b.index && a.text === b.text;
}
var ICONS = {
  book: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 3.2A1.2 1.2 0 0 1 3.7 2h3.1c.6 0 1.1.5 1.1 1.1V14H3.7a1.2 1.2 0 0 1-1.2-1.2z"/><path d="M8 3.1c0-.6.5-1.1 1.1-1.1h3.1c.66 0 1.2.54 1.2 1.2v9.6c0 .66-.54 1.2-1.2 1.2H8"/></svg>',
  up: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10l4-4 4 4"/></svg>',
  down: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>',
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
    this.root = this.build();
  }
  build() {
    const root = el("div", "nr-block");
    root.tabIndex = -1;
    root.dataset.novelReader = "1";
    this.root = root;
    this.applyLook();
    const bar = el("div", "nr-bar");
    const mark = el("span", "nr-mark");
    mark.innerHTML = ICONS.book;
    const label = el("span", "nr-label");
    this.titleNode = el("b", "nr-title");
    this.sepNode = el("span", "nr-sep", "·");
    this.chapterNode = el("span", "nr-chapter");
    label.append(this.titleNode, this.sepNode, this.chapterNode);
    this.countNode = el("span", "nr-count nr-num");
    this.pageNode = el("span", "nr-page nr-num");
    this.pageNode.setAttribute("aria-live", "polite");
    const tools = el("div", "nr-tools");
    this.prevBtn = this.button("up", "passage.prev", () => this.step(-1));
    this.nextBtn = this.button("down", "passage.next", () => this.step(1));
    this.closeBtn = this.button("close", "passage.close", () => this.close());
    tools.append(this.prevBtn, this.nextBtn, this.closeBtn);
    this.progressFill = el("i");
    const progress = el("div", "nr-bar-progress");
    progress.append(this.progressFill);
    bar.append(mark, label, this.countNode, this.pageNode, tools, progress);
    const body = el("div", "nr-body");
    this.textNode = el("p", "nr-text");
    body.append(this.textNode);
    this.toast = el("div", "nr-toast");
    this.toast.setAttribute("role", "status");
    bar.prepend(this.toast);
    root.append(bar, body);
    this.bar = bar;
    this.body = body;
    return root;
  }
  button(icon, key, onClick) {
    const node = el("button", "nr-ic");
    node.type = "button";
    node.dataset.key = key;
    node.setAttribute("aria-label", this.t(key));
    node.title = this.t(key);
    node.innerHTML = ICONS[icon];
    node.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      onClick();
    });
    return node;
  }
  /** 字号、行距、字体与伪装抬头都走 CSS 变量，改设置不必重建 DOM。 */
  applyLook() {
    const settings = store.state.settings;
    this.root.dataset.disguise = settings.disguise;
    this.root.style.setProperty("--nr-fs", `${settings.fontSize}px`);
    this.root.style.setProperty("--nr-lh", String(settings.lineHeight));
    this.root.style.setProperty("--nr-font", fontStack(settings));
    this.root.style.setProperty("--nr-rows", { short: 7, medium: 11, long: 15 }[settings.density]);
  }
  syncLabels() {
    for (const node of this.root.querySelectorAll(".nr-ic[data-key]")) {
      node.setAttribute("aria-label", this.t(node.dataset.key));
      node.title = this.t(node.dataset.key);
    }
  }
  mount() {
    this.area.append(this.root);
    this.renderSkeleton();
    this.syncButtons();
    this.resize = new ResizeObserver(() => this.paginate());
    this.resize.observe(this.body);
    this.onFonts = () => this.paginate();
    document.fonts.addEventListener("loadingdone", this.onFonts);
    this.unsubscribe = store.subscribe(() => this.onStore());
    this.load().then(() => {
      if (this.advanceOnOpen) this.step(1);
    });
    return this;
  }
  renderSkeleton() {
    this.body.replaceChildren();
    const skeleton = el("div", "nr-skeleton");
    skeleton.append(el("span"), el("span"), el("span"));
    this.body.append(skeleton);
    this.titleNode.textContent = this.t("passage.loading");
    this.chapterNode.textContent = "";
    this.countNode.textContent = "";
  }
  async load() {
    if (!store.state.currentBookId) {
      this.showMessage(this.t("passage.empty"));
      return;
    }
    const passage = await store.read();
    if (this.destroyed) return;
    if (!passage) this.showMessage(store.state.readError || this.t("passage.error"));
    else if (passage !== this.passage) this.applyPassage(passage);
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
    this.anchor = samePassage(bookmark?.passage, passage) ? bookmark.offset : 0;
    if (this.backwards && previous?.bookId === passage.bookId && passage.index === previous.index - 1) {
      this.anchor = Infinity;
    }
    this.renderBody();
    this.renderHeader();
    this.paginate();
  }
  renderBody() {
    const passage = this.passage;
    this.textNode.dataset.empty = passage.text ? "false" : "true";
    this.textNode.textContent = passage.text || this.t("passage.end");
    if (!this.textNode.isConnected) this.body.replaceChildren(this.textNode);
  }
  paginate() {
    if (!this.passage || this.destroyed) return;
    const pages = measurePages(this.textNode);
    if (!pages) return;
    this.pages = pages;
    const index = pages.findLastIndex((page) => page.offset <= this.anchor);
    this.showPage(index, this.anchor === Infinity);
  }
  showPage(index, remember = true) {
    this.page = index;
    const page = this.pages[index];
    if (remember) this.anchor = page.offset;
    bookmark = { passage: this.passage, offset: this.anchor };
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
    const passage = store.state.passage;
    if (passage && passage !== this.passage) this.applyPassage(passage);
    else this.syncButtons();
  }
  syncSettings() {
    if (this.settings === store.state.settings) return;
    this.settings = store.state.settings;
    this.applyLook();
    if (this.passage) {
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
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}
function installStealth({ t: t2 }) {
  retainStyle();
  store.load();
  let active = null;
  let activeArea = null;
  let lastArea = null;
  let observer = null;
  let frame = 0;
  let openTries = 0;
  let bossHidden = false;
  let disposed = false;
  const teardown = (remember = true) => {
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
    observer = new MutationObserver(() => {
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
    openTries = 0;
    const tick = () => {
      if (disposed) return;
      if (!area.isConnected) return;
      if (area.querySelector(`${ROW}[aria-expanded="true"]`)) {
        mount(area, kind);
        return;
      }
      openTries += 1;
      if (openTries < OPEN_TRIES) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const onClick = (event) => {
    if (!event.isTrusted || disposed) return;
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
    if (settings.bossKey && event.altKey && !event.isComposing && event.code === "KeyH") {
      event.preventDefault();
      bossHidden = !bossHidden;
      document.documentElement.classList.toggle("nr-boss-hide", bossHidden);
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
    } else if (event.key === "Escape") {
      event.preventDefault();
      active.close();
    }
  };
  const onBlur = () => {
    if (store.state.settings.hideOnBlur && active) active.setHidden(true);
  };
  const unsubscribe = store.subscribe(() => {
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
    teardown(false);
    document.documentElement.classList.remove("nr-boss-hide");
    releaseStyle();
  };
}

// src/client/shell/QuickBoard.jsx
var import_react9 = __toESM(require("react"), 1);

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

// src/client/shell/QuickBoard.jsx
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
  const width = Math.min(440, window.innerWidth - 20);
  return clampGeom(window.innerWidth - width - 24, window.innerHeight - Math.min(560, window.innerHeight * 0.7) - 40, width);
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
  const [open2, setOpen] = (0, import_react9.useState)(board.get());
  const [geom, setGeom] = (0, import_react9.useState)(() => readGeom() || defaultGeom());
  const panelRef = (0, import_react9.useRef)(null);
  const dragRef = (0, import_react9.useRef)(null);
  (0, import_react9.useEffect)(() => board.subscribe(() => setOpen(board.get())), []);
  (0, import_react9.useEffect)(() => {
    if (!open2) return;
    const onKey = (event) => {
      if (event.key === "Escape") board.toggle(false);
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
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onPointer, true);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onPointer, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open2]);
  (0, import_react9.useLayoutEffect)(() => {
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
    setGeom(clampGeom(event.clientX - dragRef.current.dx, event.clientY - dragRef.current.dy, width));
  };
  const endDrag = () => {
    if (!dragRef.current) return;
    dragRef.current = null;
    try {
      localStorage.setItem(GEOM_KEY, JSON.stringify(geom));
    } catch {
    }
  };
  return /* @__PURE__ */ import_react9.default.createElement("div", { className: "nr-panel", style: { left: geom.x, top: geom.y }, ref: panelRef }, /* @__PURE__ */ import_react9.default.createElement(
    "header",
    {
      className: "nr-panel-head",
      onPointerDown: startDrag,
      onPointerMove: moveDrag,
      onPointerUp: endDrag,
      onPointerCancel: endDrag
    },
    /* @__PURE__ */ import_react9.default.createElement("span", { className: "nr-panel-title" }, t2("panel.title")),
    /* @__PURE__ */ import_react9.default.createElement("div", { className: "nr-tools" }, /* @__PURE__ */ import_react9.default.createElement("button", { type: "button", className: "nr-ic", "aria-label": t2("common.close"), onClick: () => board.toggle(false) }, /* @__PURE__ */ import_react9.default.createElement("svg", { viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round" }, /* @__PURE__ */ import_react9.default.createElement("path", { d: "M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6" }))))
  ), /* @__PURE__ */ import_react9.default.createElement("div", { className: "nr-panel-body" }, /* @__PURE__ */ import_react9.default.createElement(ConsoleView, { t: t2 })));
}

// src/client/shell/QuickPill.jsx
var import_react10 = __toESM(require("react"), 1);
var ICON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M2.8 3.4A1.4 1.4 0 0 1 4.2 2h2.6c.66 0 1.2.54 1.2 1.2V14H4.2a1.4 1.4 0 0 1-1.4-1.4z"/><path d="M8.2 3.2c0-.66.54-1.2 1.2-1.2h2.6c.77 0 1.4.63 1.4 1.4v9.2c0 .77-.63 1.4-1.4 1.4H8.2"/></svg>';
function QuickPill({ t: t2 }) {
  useStyle();
  const state = useStore();
  const [open2, setOpen] = (0, import_react10.useState)(board.get());
  (0, import_react10.useEffect)(() => board.subscribe(() => setOpen(board.get())), []);
  if (!state.settings.showDockPill) return null;
  return /* @__PURE__ */ import_react10.default.createElement(
    "button",
    {
      type: "button",
      className: "nr-pill",
      "data-open": open2 ? "true" : "false",
      "aria-expanded": open2,
      "aria-label": t2("pill.label"),
      title: t2("pill.label"),
      onClick: () => board.toggle(),
      dangerouslySetInnerHTML: { __html: ICON }
    }
  );
}

// src/client/index.jsx
var inject = ["slots", "locale"];
var NS = "novel-reader";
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
  ctx.slots.inject(
    "plugins.bundle.config",
    () => ctx.slots.register(
      { name: "plugins.bundle.config", key: NS, locale: NS },
      (props) => props.view === "summary" ? /* @__PURE__ */ import_react11.default.createElement(ConsoleSummary, { t }) : /* @__PURE__ */ import_react11.default.createElement(ConsoleView, { t })
    )
  );
  ctx.slots.inject(
    "conversation.composer.dock",
    () => ctx.slots.register({ name: "conversation.composer.dock", id: `${NS}.pill`, order: 25, locale: NS }, (props) => /* @__PURE__ */ import_react11.default.createElement(QuickPill, { t }))
  );
  ctx.slots.inject(
    "shell.overlay",
    () => ctx.slots.register({ name: "shell.overlay", id: `${NS}.board`, order: 25, locale: NS }, (props) => /* @__PURE__ */ import_react11.default.createElement(QuickBoard, { t }))
  );
}
    return module.exports;
  },
});
