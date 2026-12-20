import React from 'react'
import { ConsoleSummary, ConsoleView } from './console/ConsoleView.jsx'
import { setLanguage, t } from './core/i18n.js'
import { store } from './core/store.js'
import { installStealth } from './stealth/adapter.js'
import { QuickBoard } from './shell/QuickBoard.jsx'
import { QuickPill } from './shell/QuickPill.jsx'

export const inject = ['slots', 'locale']

const NS = 'novel-reader'

function ReaderIcon({ size = 16, active }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth={active ? 2 : 1.7} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 6Q7.5 3.3 2 5v14q5.5-1.7 10 1 4.5-2.7 10-1V5q-5.5-1.7-10 1v14" />
      <path d="M17 4.4V11l1.6-1.2 1.5 1.2V4.6" />
    </svg>
  )
}

export function apply(ctx) {
  ctx.effect(() => {
    const sync = () => {
      const language = ctx.locale.getLocale().active
      if (store.state.language === language) return
      setLanguage(language)
      store.patch({ language })
    }
    sync()
    return ctx.locale.subscribe(sync)
  })
  // 隐蔽挂载器不依赖任何插槽，装上就自己听点击
  ctx.effect(() => installStealth({ t }))
  // 页面离场或插件卸载时刷出未落盘的设置防抖，卸载时注销全局监听
  ctx.effect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return
    const flushOnExit = () => {
      if (store.dirty) store.flushSettings(true)
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushOnExit()
    }
    window.addEventListener('pagehide', flushOnExit)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('pagehide', flushOnExit)
      document.removeEventListener('visibilitychange', onVisibility)
      flushOnExit()
    }
  })

  // 头像设置和插件详情是两个独立入口，复用同一个书架与进度。
  ctx.slots.inject('settings.section', () =>
    ctx.slots.register(
      { name: 'settings.section', id: NS, order: 65, label: () => t('settings.title'), locale: NS },
      () => <ConsoleView t={t} />,
    ),
  )
  ctx.slots.inject('settings.section.icon', () =>
    ctx.slots.register({ name: 'settings.section.icon', id: NS }, ReaderIcon),
  )

  ctx.slots.inject('plugins.bundle.config', () =>
    ctx.slots.register(
      { name: 'plugins.bundle.config', key: NS, locale: NS },
      (props) => (props.view === 'summary' ? <ConsoleSummary t={t} /> : <ConsoleView t={t} />),
    ),
  )

  ctx.slots.inject('conversation.composer.dock', () =>
    ctx.slots.register({ name: 'conversation.composer.dock', id: `${NS}.pill`, order: 25, locale: NS }, (props) => (
      <QuickPill t={t} />
    )),
  )

  ctx.slots.inject('shell.overlay', () =>
    ctx.slots.register({ name: 'shell.overlay', id: `${NS}.board`, order: 25, locale: NS }, (props) => (
      <QuickBoard t={t} />
    )),
  )
}
