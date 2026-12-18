import React from 'react'
import { store } from '../core/store.js'
import { useStore } from '../core/useStore.js'
import { FONT_FAMILIES } from '../../shared/defaults.js'
import { fontStack } from '../../shared/fonts.js'
import { Card, Row, Segmented, SettingInput } from './ui.jsx'

export function StyleTab({ t }) {
  const { settings } = useStore()
  const set = (patch) => store.updateSettings(patch)
  const preview = fontStack(settings)

  return (
    <div className="nr-pane">
      <div className="nr-preview">
        <p className="nr-preview-text" style={{
          fontSize: `${settings.fontSize}px`, lineHeight: settings.lineHeight, fontFamily: preview,
        }}>{t('style.preview.sample')}</p>
      </div>
      <Card title={t('style.text')}>
        <Row title={t('style.density')}>
          <Segmented
            value={settings.density}
            label={t('style.density')}
            onChange={(value) => set({ density: value })}
            options={[
              { value: 'short', label: t('style.density.short') },
              { value: 'medium', label: t('style.density.medium') },
              { value: 'long', label: t('style.density.long') },
            ]}
          />
        </Row>
        <Row title={t('style.fontSize')}>
          <div className="nr-row-side" data-grow="true">
            <input
              className="nr-range"
              type="range"
              min="11"
              max="20"
              step="0.5"
              value={settings.fontSize}
              aria-label={t('style.fontSize')}
              onChange={(event) => set({ fontSize: Number(event.target.value) })}
            />
            <span className="nr-range-val nr-num">{settings.fontSize}px</span>
          </div>
        </Row>
        <Row title={t('style.lineHeight')}>
          <div className="nr-row-side" data-grow="true">
            <input
              className="nr-range"
              type="range"
              min="1.4"
              max="2.4"
              step="0.05"
              value={settings.lineHeight}
              aria-label={t('style.lineHeight')}
              onChange={(event) => set({ lineHeight: Number(event.target.value) })}
            />
            <span className="nr-range-val nr-num">{settings.lineHeight.toFixed(2)}</span>
          </div>
        </Row>
        <div className="nr-row nr-fonts">
          <div className="nr-row-title">{t('style.fontFamily')}</div>
          <div className="nr-grid" role="group" aria-label={t('style.fontFamily')}>
            {FONT_FAMILIES.map((value) => (
              <button
                key={value}
                type="button"
                className="nr-chip-btn"
                data-on={settings.fontFamily === value ? 'true' : 'false'}
                aria-pressed={settings.fontFamily === value}
                style={{ fontFamily: fontStack({ fontFamily: value, customFont: settings.customFont }) }}
                onClick={() => set({ fontFamily: value })}
              >
                {t(`style.fontFamily.${value}`)}
              </button>
            ))}
          </div>
        </div>
        {settings.fontFamily === 'custom' ? (
          <Row title={t('style.customFont')} desc={t('style.customFont.hint')}>
            <SettingInput value={settings.customFont} maxLength={80} placeholder={t('style.customFont.placeholder')}
              label={t('style.customFont')} onChange={customFont => set({ customFont })} />
          </Row>
        ) : null}
      </Card>
    </div>
  )
}
