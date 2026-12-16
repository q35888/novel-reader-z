/**
 * 仅开发用：把 src/preview.jsx 单文件打包成 /tmp/nr-ui-preview.html，
 * 用浏览器直接打开就能看插件 UI 本身的样子。
 */
import { build } from 'esbuild'
import { writeFile } from 'node:fs/promises'

const result = await build({
  entryPoints: ['src/preview.jsx'],
  bundle: true,
  write: false,
  format: 'iife',
  platform: 'browser',
  jsx: 'transform',
  jsxFactory: 'React.createElement',
  jsxFragment: 'React.Fragment',
  loader: { '.css': 'text' },
  charset: 'utf8',
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'warning',
})

const script = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>novel-reader 预览</title>
<style>
  :root {
    --dsw-alias-label-primary: #e9e9ee;
    --dsw-alias-label-secondary: #9a9aa5;
    --dsw-alias-bg-base: #0f0f11;
    --dsw-alias-bg-layer-1: #151518;
    --dsw-alias-bg-layer-2: #1d1d21;
    --dsw-alias-border-l1: rgba(255, 255, 255, 0.08);
    --dsw-alias-border-l2: rgba(255, 255, 255, 0.16);
    --dsw-alias-brand-primary: #8b7cff;
    --dsw-alias-state-success-primary: #3fbf8f;
    --dsw-alias-state-warn-primary: #e0a458;
    --dsw-alias-state-error-primary: #f06a6a;
  }
  html, body { margin: 0; background: var(--dsw-alias-bg-base); }
  body {
    font-family: -apple-system, "SF Pro Text", "PingFang SC", sans-serif;
    color: var(--dsw-alias-label-primary);
    padding: 28px 0 80px;
  }
  .frame { width: 700px; margin: 0 auto; }
  .caption {
    font-size: 11px; letter-spacing: .08em; text-transform: uppercase;
    color: var(--dsw-alias-label-secondary); margin: 0 0 10px 2px;
  }
  .row-demo {
    margin-top: 34px; border: 1px solid var(--dsw-alias-border-l1);
    border-radius: 12px; background: var(--dsw-alias-bg-layer-1); overflow: hidden;
  }
  .row-demo > .head {
    display: flex; align-items: center; gap: 8px;
    padding: 9px 12px; font-size: 12px; color: var(--dsw-alias-label-secondary);
    border-bottom: 1px solid var(--dsw-alias-border-l1);
  }
  .row-demo > .head .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-warn-primary); }
  .row-demo > .body { padding: 12px; }
</style>
</head>
<body>
  <div class="frame">
    <p class="caption">plugins.bundle.config</p>
    <div id="console"></div>
    <p class="caption" style="margin-top:36px">shell.overlay / 工具行</p>
    <div class="row-demo">
      <div class="head"><span class="dot"></span><span>novel_reader read</span></div>
      <div class="body" id="row"></div>
    </div>
  </div>
<script>${script}</script>
</body>
</html>`

await writeFile('/tmp/nr-ui-preview.html', html)
console.log('wrote /tmp/nr-ui-preview.html', (html.length / 1024).toFixed(1) + ' KB')
