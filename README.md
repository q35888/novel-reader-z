# 小说摸鱼 Z（novel-reader-z）

<img src="assets/icon-180.png" alt="小说摸鱼 Z" width="76" align="right">

把本地 `TXT` / `MD` / `EPUB` 小说藏进 DeepSeek Harness 的工具行与思考行：平时看到的是命令日志和思考摘要，按住 `Option`（Windows / Linux 为 `Alt`）点开一次工具调用，正文就接在它后面，普通点击完全不受影响。

## 核心特性

- **纯本地运行**：读的是本地书库文件，不发起任何模型请求，不修改原始会话内容。
- **固定高度自动分页**：阅读区高度不随正文变化，长段按实际排版自动分页无需框内滚动，短段自然留白，避免界面跳动。
- **双阅读形态**：提供「工具行控制台（带进度条与控制栏）」与「隐藏纯文本沉浸模式」，并支持「日志 / 书名 / 隐藏」三档阅读栏标题。
- **顺手快捷键与老板键**：支持 `→` / `N` / `Space` 下一页、`←` / `P` / `Shift + Space` 上一页、`Esc` 收起，以及 `Option + H`（Windows / Linux 为 `Alt + H`）一键隐藏与失焦自动隐藏；书名模式下点击阅读块标题栏可就地打开快捷面板。
- **书架与目录**：从左下角头像进入 **设置 → Novel Reader**。按阅读状态筛选书籍，按书名或文件名搜索。在目录里可以直接换书，按章号或标题找章节。
- **三档段长与十三档字体**：切换段长时按原文位置续读。默认**跟随 DSH 宿主当前字体**（同步 `--dsw-font-family` / `--ds-font-family-code`），内置 12 档风格（跟随 DSH、DSH 代码、苹方黑体、MiSans、思源黑体、筑紫圆体、典雅书宋、宋体、明朝体、楷体、仿宋、等宽）加自定义本机字体，并提供实时仿真预览、3 套快捷排版方案、首行缩进/顶格对齐、柔化墨色与字距调节。设置入口统一显示 Novel Reader，页内文案跟随 DSH 语言。
- **书架管理**：批量导入 `TXT` / `MD` / `EPUB`，自动保存各书进度。可导出书目和进度，恢复前预览影响范围。

## 界面截图

### 书架与目录

打开 **设置 → Novel Reader**，点顶部书名就能换书。目录支持按章号或标题搜索，也可以一键回到当前章。

| 书架 · 筛选与选读 | 目录 · 搜索与跳章 |
| :---: | :---: |
| [![书架中的阅读状态、书名搜索和各书进度](docs/screenshots/shelf.png)](docs/screenshots/shelf.png) | [![章节搜索、当前章标记和上下章切换](docs/screenshots/chapters.png)](docs/screenshots/chapters.png) |

### 工具行内嵌阅读

按住 `Option / Alt` 点开任意工具调用即可在展开区内阅读正文，支持进度展示、快速翻页与收起。

![工具行内嵌阅读](docs/screenshots/tool-row.png)

### 隐蔽与伪装设置

自由配置触发方式（`Option + 点击` 或直接点击）、可阅读位置（命令 / 读文件 / 搜索 / 改文件 / 其他工具 / 思考）、阅读栏标题、老板键与切出窗口时隐藏。

![隐蔽与伪装设置](docs/screenshots/stealth.png)

## 安装与用法

```bash
dsh plugin add novel-reader-z
# 或从 GitHub 安装：dsh plugin add github:q35888/novel-reader-z
```

或在本地构建后在 DeepSeek Harness 桌面端「插件」页添加目录并启用：

```bash
git clone https://github.com/q35888/novel-reader-z.git
cd novel-reader-z
npm install
npm run build
```

使用步骤：

1. 点左下角头像 → **设置 → Novel Reader → 书架**。点 **导入**，或把文件直接拖到书架上，每本最多 12 MB。原有的插件详情入口也可用。
2. 用 **全部 / 在读 / 未读 / 已读完** 筛选，点 **选读** 继续上次的进度。要换书，可直接点顶部书名旁的 **换书**。
3. 点 **目录** 或当前章节名。输入 `109`、`第一百零九章` 或标题关键词，唯一匹配可回车跳转；有多个结果时点选。点 **定位当前章** 清空搜索并回到正在读的位置。
4. 在对话中按住 `Option`（Windows / Linux 为 `Alt`）点击工具调用行展开阅读。普通点击仍查看工具原文。
5. **排版** 可在顶部实时仿真预览卡（支持跟随 / 浅色 / 深色预览）中调整字体、快捷方案、首行缩进、墨色、字号、行距、字距与段长。**隐蔽** 可设置触发方式、挂载位置、伪装抬头（含实时抬头预览）、老板键与失焦隐藏。保存失败时点 **重试**。
6. **书架 → 管理** 内可查看书库目录、导出进度、恢复备份或删除书籍。点 **完成** 收起。进度备份不含正文，换机先导入同名原书。恢复只合并较新的进度；删除会一并删除书库副本和进度，需再次确认。

## 数据存储

书本副本保存在 `$DSH_HOME/novel-reader/books`，阅读进度与设置保存在 `$DSH_HOME/novel-reader/state.json`。卸载插件不会自动删除这两处数据。

## 开发与验证

```bash
npm run build   # 打包 client.js（esbuild）
npm test        # node --test
```

## License

MIT，详见 [LICENSE](LICENSE)。

---

同系列 Z 插件：[dsh-english-gym-z](https://github.com/q35888/dsh-english-gym-z) · [dsh-lx-music-z](https://github.com/q35888/dsh-lx-music-z) · [dsh-zhijing-z](https://github.com/q35888/dsh-zhijing-z)
