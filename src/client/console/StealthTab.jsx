import React from 'react'
import { store } from '../core/store.js'
import { useStore } from '../core/useStore.js'
import { REGIONS } from '../../shared/defaults.js'
import { Card, Icon, Kbd, Row, Segmented, SettingInput, Switch } from './ui.jsx'

export function StealthTab({ t }) {
  const { settings } = useStore()

  const set = (patch) => store.updateSettings(patch)
  const setRegion = (region, on) => set({ regions: { ...settings.regions, [region]: on } })
  const isLog = settings.disguise === 'log'
  const isBare = settings.disguise === 'bare'

  return (
    <div className="nr-pane">
      <Card title={t('stealth.open')}>
        <Row title={t('stealth.enabled')}>
          <Switch on={settings.enabled} label={t('stealth.enabled')} onChange={(value) => set({ enabled: value })} />
        </Row>
        <Row title={t('stealth.trigger')} desc={settings.trigger === 'alt' ? t('stealth.trigger.hint') : t('stealth.direct.hint')}>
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
        <Row title={t('stealth.continue')} desc={t('stealth.continue.hint')}>
          <Switch
            on={settings.continueOnReopen}
            label={t('stealth.continue')}
            onChange={(value) => set({ continueOnReopen: value })}
          />
        </Row>
        <Row title={t('stealth.dock')}>
          <Switch on={settings.showDockPill} label={t('stealth.dock')} onChange={(value) => set({ showDockPill: value })} />
        </Row>
      </Card>

      <Card title={t('stealth.privacy')}>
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
        {isLog ? (
          <Row title={t('stealth.disguiseLabel')}>
            <SettingInput value={settings.disguiseLabel} maxLength={32} label={t('stealth.disguiseLabel')}
              onChange={disguiseLabel => set({ disguiseLabel })} />
          </Row>
        ) : null}
        <div className="nr-disguise-preview" data-disguise={settings.disguise} aria-label={t('stealth.preview')}>
          <span className="nr-disguise-tag">{t('stealth.preview')}</span>
          <div className="nr-disguise-bar">
            {isBare ? (
              <span className="nr-disguise-bare">{t('stealth.disguise.bare')}</span>
            ) : (
              <>
                <span className="nr-preview-mark" aria-hidden="true">
                  <Icon name={isLog ? 'terminal' : 'book'} size={12} />
                </span>
                {isLog ? (
                  <span className="nr-preview-label nr-preview-mono">{settings.disguiseLabel || 'trace.log'}</span>
                ) : (
                  <span className="nr-preview-label">
                    <span>{t('style.preview.book')}</span>
                    <span className="nr-preview-sep" aria-hidden="true">·</span>
                    <span className="nr-preview-chapter">{t('style.preview.chapter')}</span>
                  </span>
                )}
                <span className="nr-preview-count nr-num">{isLog ? '#48/120' : '48/120'}</span>
              </>
            )}
          </div>
        </div>
        <Row
          title={t('stealth.bossKey')}
          desc={(
            <span className="nr-kbd-hint">
              <span className="nr-kbd-combo"><Kbd>Option</Kbd><span aria-hidden="true">+</span><Kbd>H</Kbd></span>
              <span>{t('stealth.bossKey.hint')}</span>
            </span>
          )}
        >
          <Switch on={settings.bossKey} label={t('stealth.bossKey')} onChange={(value) => set({ bossKey: value })} />
        </Row>
        <Row title={t('stealth.hideOnBlur')}>
          <Switch on={settings.hideOnBlur} label={t('stealth.hideOnBlur')} onChange={(value) => set({ hideOnBlur: value })} />
        </Row>
      </Card>
    </div>
  )
}
