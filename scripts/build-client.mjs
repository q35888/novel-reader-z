import * as esbuild from 'esbuild'

const watch = process.argv.includes('--watch')

const options = {
  entryPoints: ['src/client/index.jsx'],
  bundle: true,
  platform: 'browser',
  format: 'cjs',
  target: ['es2020'],
  jsx: 'transform',
  outfile: 'client.js',
  external: ['react'],
  loader: { '.css': 'text' },
  charset: 'utf8',
  banner: {
    js: [
      '/* 由 src/client/ 构建，勿手改。运行 npm run build。 */',
      'window.__ModuleLoader__.load({',
      "  id: 'novel-reader-z',",
      '  factory(require) {',
      '    var module = { exports: {} };',
      '    var exports = module.exports;',
    ].join('\n'),
  },
  footer: {
    js: ['    return module.exports;', '  },', '});'].join('\n'),
  },
}

if (watch) {
  const context = await esbuild.context(options)
  await context.watch()
  console.log('[build] watching src/client/ -> client.js')
  const stop = async () => {
    await context.dispose()
    process.exit(0)
  }
  process.on('SIGINT', stop)
  process.on('SIGTERM', stop)
} else {
  const result = await esbuild.build({ ...options, metafile: true })
  const bytes = result.metafile?.outputs?.['client.js']?.bytes ?? 0
  console.log(`[build] client.js ${(bytes / 1024).toFixed(1)} KB`)
}
