import React, { useState } from 'react'
import { store } from '../core/store.js'
import { useStore } from '../core/useStore.js'
import { REGIONS } from '../../shared/defaults.js'
import { Card, Row, Segmented, Switch } from './ui.jsx'

export function StealthTab({ t }) {
  const { settings } = useStore()
  const [label, setLabel] = useState(settings.disguiseLabel)

  const set = (patch) => store.updateSettings(patch)
  const setRegion = (region, on) => set({ regions: { ...settings.regions, [region]: on } })

  return (
    <div className="nr-pane">
      <Card>
        <Row title={t('stealth.trigger')} desc={t('stealth.trigger.hint')}>
          <Segmented
            value={settings.trigger}
            label={t('stealth.trigger')}
            onChange={(value) => set({ trigger: value })}
            options={[
              { value: 'alt', label: t('stealth.trigger.alt') },
              { value: 'direct', label: t('stealth.trigger.direct') },
            ]}
          />
        </Row>
        <div className="nr-row" data-stack="true">
          <div className="nr-row-title">{t('stealth.regions')}</div>
          <div className="nr-grid">
            {REGIONS.map((region) => (
              <button
                key={region}
                type="button"
                className="nr-chip-btn"
                data-on={settings.regions[region] ? 'true' : 'false'}
                aria-pressed={settings.regions[region]}
                onClick={() => setRegion(region, !settings.regions[region])}
              >
                {t(`region.${region}`)}
              </button>
            ))}
          </div>
        </div>
        <Row title={t('stealth.continue')}>
          <Switch
            on={settings.continueOnReopen}
            label={t('stealth.continue')}
            onChange={(value) => set({ continueOnReopen: value })}
          />
        </Row>
      </Card>

      <Card>
        <Row title={t('stealth.disguise')} desc={t('stealth.disguise.hint')}>
          <Segmented
            value={settings.disguise}
            label={t('stealth.disguise')}
            onChange={(value) => set({ disguise: value })}
            options={[
              { value: 'subtle', label: t('stealth.disguise.subtle') },
              { value: 'log', label: t('stealth.disguise.log') },
              { value: 'bare', label: t('stealth.disguise.bare') },
            ]}
          />
        </Row>
        {settings.disguise === 'log' ? (
          <Row title={t('stealth.disguiseLabel')}>
            <input
              className="nr-input"
              value={label}
              maxLength={24}
              aria-label={t('stealth.disguiseLabel')}
              onChange={(event) => setLabel(event.target.value)}
              onBlur={() => set({ disguiseLabel: label.trim() || 'trace.log' })}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.currentTarget.blur()
              }}
            />
          </Row>
        ) : null}
      </Card>

      <Card>
        <Row title={t('stealth.enabled')}>
          <Switch on={settings.enabled} label={t('stealth.enabled')} onChange={(value) => set({ enabled: value })} />
        </Row>
        <Row title={t('stealth.bossKey')} desc={t('stealth.bossKey.hint')}>
          <Switch on={settings.bossKey} label={t('stealth.bossKey')} onChange={(value) => set({ bossKey: value })} />
        </Row>
        <Row title={t('stealth.hideOnBlur')}>
          <Switch on={settings.hideOnBlur} label={t('stealth.hideOnBlur')} onChange={(value) => set({ hideOnBlur: value })} />
        </Row>
        <Row title={t('stealth.dock')}>
          <Switch on={settings.showDockPill} label={t('stealth.dock')} onChange={(value) => set({ showDockPill: value })} />
        </Row>
      </Card>
    </div>
  )
}
