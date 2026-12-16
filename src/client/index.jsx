import React from 'react'
import { ConsoleSummary, ConsoleView } from './console/ConsoleView.jsx'
import { setLanguage, t } from './core/i18n.js'
import { store } from './core/store.js'
import { installStealth } from './stealth/adapter.js'
import { QuickBoard } from './shell/QuickBoard.jsx'
import { QuickPill } from './shell/QuickPill.jsx'

export const inject = ['slots', 'locale']

const NS = 'novel-reader'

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
