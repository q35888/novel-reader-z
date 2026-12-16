# 小说摸鱼 Z（novel-reader-z）

<img src="assets/icon-180.png" alt="小说摸鱼 Z" width="76" align="right">

把本地 `TXT` / `MD` / `EPUB` 小说藏进 DeepSeek Harness 的工具行与思考行：平时看到的是命令日志和思考摘要，按住 `Option`（Windows / Linux 为 `Alt`）点开一次工具调用，正文就接在它后面，普通点击完全不受影响。

## 核心特性

- **纯本地运行**：读的是本地书库文件，不发起任何模型请求，不修改原始会话内容。
- **固定高度自动分页**：阅读区高度不随正文变化，长段按实际排版自动分页无需框内滚动，短段自然留白，避免界面跳动。
- **双阅读形态**：提供「工具行控制台（带进度条与控制栏）」与「无头纯文本沉浸模式」，并支持「日志 / 书名 / 无头」三档伪装抬头。
- **顺手快捷键与老板键**：无头模式下鼠标移入正文连续点右下角箭头即可翻页；支持 `→` / `N` 下一页、`←` / `P` 上一页、`Esc` 收起，以及 `Option + H`（Windows / Linux 为 `Alt + H`）一键隐藏与失焦自动隐藏。
- **三档段长与六档字体**：支持切换每段长度（按百分比折算进度不回开头），内置宋体、黑体、楷体、仿宋、等宽及自定义本机字体，界面文案跟随 DSH 当前语言（中文 / English）。
- **书库管理与备份**：支持拖入导入 `TXT` / `MD` / `EPUB`、阅读进度自动保存以及 JSON 进度导出与合并恢复。

## 界面截图

### 工具行内嵌阅读

按住 `Option / Alt` 点开任意工具调用即可在展开区内阅读正文，支持进度展示、快速翻页与收起。

![工具行内嵌阅读](docs/screenshots/tool-row.png)

### 控制台模式

完整工具行控制台形态，提供清晰页码进度与翻页操作。

![控制台模式](docs/screenshots/console.png)

### 隐蔽与伪装设置

自由配置触发方式（`Option + 点击` 或直接点击）、挂载位置（命令 / 读文件 / 搜索 / 改文件 / 其他工具 / 思考）、伪装抬头、老板键与失焦隐藏。

![隐蔽与伪装设置](docs/screenshots/stealth.png)

## 安装与用法

```bash
dsh plugin add github:q35888/novel-reader-z
```

或在本地构建后在 DeepSeek Harness 桌面端「插件」页添加目录并启用：

```bash
git clone https://github.com/q35888/novel-reader-z.git
cd novel-reader-z
npm install
npm run build
```

使用步骤：

1. 打开 **插件 → 小说摸鱼 Z → 书库**，拖入或选择本地 `TXT` / `MD` / `EPUB` 文件，导入后即可阅读。
2. 在对话中按住 `Option`（Windows / Linux 为 `Alt`）点击任意工具调用行展开阅读；普通点击仍正常查看工具原文。
3. 在 **隐蔽** 中调整触发方式、挂载位置、伪装抬头、老板键（`Option + H`）与失焦隐藏。
4. 在 **排版** 中调整字号、行距、字体与每段长度，右侧实时预览。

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
