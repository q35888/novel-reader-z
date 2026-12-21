import React, { useId, useMemo, useState } from 'react'
import { DEFAULT_SETTINGS } from '../../shared/defaults.js'
import { CUSTOM_FONT_SUGGESTIONS, FONT_GROUPS, fontStack } from '../../shared/fonts.js'
import {
  DEFAULT_STYLE_PATCH,
  STYLE_PRESETS,
  formatPassageText,
  matchesPreset,
} from '../../shared/typography.js'
import { store } from '../core/store.js'
import { useStore } from '../core/useStore.js'
import { Card, Icon, Row, Segmented, SettingInput, StepperRange } from './ui.jsx'

function checkLocalFont(name) {
  const trimmed = String(name || '').trim()
  if (!trimmed || typeof document === 'undefined' || !document.fonts?.check) return null
  try {
    return document.fonts.check(`14px ${JSON.stringify(trimmed)}`)
  } catch {
    return null
  }
}

export function StyleTab({ t }) {
  const { settings } = useStore()
  const [previewTheme, setPreviewTheme] = useState('auto')
  const listId = useId()
  const set = (patch) => store.updateSettings(patch)
  const previewFont = fontStack(settings)
  const sampleText = useMemo(
    () => formatPassageText(t('style.preview.sample'), { textIndent: settings.textIndent, startsParagraph: true }),
    [t, settings.textIndent],
  )
  const customTrimmed = (settings.customFont || '').trim()
  const customMatched = useMemo(() => checkLocalFont(customTrimmed), [customTrimmed])
  const isLog = settings.disguise === 'log'
  const isBare = settings.disguise === 'bare'

  return (
    <div className="nr-pane nr-style-pane">
      {/* 顶部实时仿真阅读块预览 */}
      <div className="nr-preview-wrap">
        <div className="nr-preview-head">
          <div className="nr-preview-themes" role="radiogroup" aria-label={t('style.preview.theme')}>
            {[
              { value: 'auto', label: t('style.preview.auto') },
              { value: 'light', label: t('style.preview.light'), icon: 'sun' },
              { value: 'dark', label: t('style.preview.dark'), icon: 'moon' },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                role="radio"
                className="nr-theme-pill"
                aria-checked={previewTheme === item.value}
                data-on={previewTheme === item.value ? 'true' : 'false'}
                onClick={() => setPreviewTheme(item.value)}
              >
                {item.icon ? <Icon name={item.icon} size={11} /> : null}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div
          className="nr-preview-card"
          data-disguise={settings.disguise}
          data-ink={settings.inkTone}
          data-theme={previewTheme}
          data-preview-theme={previewTheme}
        >
          {!isBare && (
            <div className="nr-preview-bar">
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
              <span className="nr-preview-progress" aria-hidden="true"><i style={{ width: '40%' }} /></span>
            </div>
          )}
          <div className="nr-preview-body">
            <p
              className="nr-preview-text"
              style={{
                fontFamily: previewFont,
                fontSize: `${settings.fontSize}px`,
                lineHeight: settings.lineHeight,
                letterSpacing: `${settings.letterSpacing}em`,
              }}
            >
              {sampleText}
            </p>
          </div>
        </div>
      </div>

      {/* 快捷方案条 */}
      <div className="nr-preset-strip">
        <div className="nr-preset-group" role="group" aria-label={t('style.presets')}>
          {STYLE_PRESETS.map((preset) => {
            const active = matchesPreset(settings, preset)
            return (
              <button
                key={preset.id}
                type="button"
                className="nr-preset-btn"
                data-on={active ? 'true' : 'false'}
                aria-pressed={active}
                onClick={() => set(preset.patch)}
              >
                {t(`style.preset.${preset.id}`)}
              </button>
            )
          })}
        </div>
        <button
          type="button"
          className="nr-btn nr-reset-btn"
          data-tone="ghost"
          onClick={() => set(DEFAULT_STYLE_PATCH)}
        >
          <Icon name="rotate" size={13} />
          <span>{t('style.reset')}</span>
        </button>
      </div>

      {/* 分组字样卡片网格 */}
      <Card title={t('style.fontFamily')}>
        <div className="nr-font-groups" role="group" aria-label={t('style.fontFamily')}>
          {FONT_GROUPS.map((group) => (
            <div key={group.id} className="nr-font-group">
              <div className="nr-font-group-title">{t(`style.fontGroup.${group.id}`)}</div>
              <div className="nr-font-grid" data-group={group.id}>
                {group.items.map((value) => {
                  const active = settings.fontFamily === value
                  const cardFont = fontStack({ fontFamily: value, customFont: settings.customFont })
                  return (
                    <button
                      key={value}
                      type="button"
                      className="nr-font-card"
                      data-on={active ? 'true' : 'false'}
                      aria-pressed={active}
                      onClick={() => set({ fontFamily: value })}
                    >
                      {value === 'host' && <span className="nr-font-badge">{t('style.recommended')}</span>}
                      <span className="nr-font-check" aria-hidden="true">
                        {active ? <Icon name="check" size={12} /> : null}
                      </span>
                      <span className="nr-font-sample" style={{ fontFamily: cardFont }}>
                        {t('style.fontSample')}
                      </span>
                      <span className="nr-font-name">{t(`style.fontFamily.${value}`)}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {settings.fontFamily === 'custom' ? (
          <div className="nr-custom-font">
            <Row title={t('style.customFont')} desc={t('style.customFont.hint')}>
              <SettingInput
                value={settings.customFont}
                maxLength={80}
                list={listId}
                placeholder={t('style.customFont.placeholder')}
                label={t('style.customFont')}
                onChange={(customFont) => set({ customFont })}
              />
              <datalist id={listId}>
                {CUSTOM_FONT_SUGGESTIONS.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </Row>
            {customTrimmed && customMatched !== null ? (
              <div className="nr-font-probe" data-ok={customMatched ? 'true' : 'false'}>
                <span className="nr-probe-dot" aria-hidden="true" />
                <span>{customMatched ? t('style.customFont.matched') : t('style.customFont.missing')}</span>
              </div>
            ) : null}
            <div className="nr-font-suggestions" role="group" aria-label={t('style.customFont.suggestions')}>
              <span className="nr-font-sug-label">{t('style.customFont.suggestions')}</span>
              <div className="nr-grid">
                {CUSTOM_FONT_SUGGESTIONS.map((name) => {
                  const active = customTrimmed === name
                  return (
                    <button
                      key={name}
                      type="button"
                      className="nr-chip-btn"
                      data-on={active ? 'true' : 'false'}
                      aria-pressed={active}
                      onClick={() => set({ customFont: name })}
                    >
                      {name}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        ) : null}
      </Card>

      {/* 正文排版参数 */}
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
        <Row title={t('style.textIndent')}>
          <Segmented
            value={settings.textIndent}
            label={t('style.textIndent')}
            onChange={(value) => set({ textIndent: value })}
            options={[
              { value: 'indent', label: t('style.textIndent.indent') },
              { value: 'flush', label: t('style.textIndent.flush') },
            ]}
          />
        </Row>
        <Row title={t('style.inkTone')}>
          <Segmented
            value={settings.inkTone}
            label={t('style.inkTone')}
            onChange={(value) => set({ inkTone: value })}
            options={[
              { value: 'standard', label: t('style.inkTone.standard') },
              { value: 'soft', label: t('style.inkTone.soft') },
              { value: 'muted', label: t('style.inkTone.muted') },
            ]}
          />
        </Row>
        <Row title={t('style.fontSize')}>
          <StepperRange
            value={settings.fontSize}
            min={11}
            max={20}
            step={0.5}
            defaultValue={DEFAULT_SETTINGS.fontSize}
            label={t('style.fontSize')}
            decreaseLabel={t('style.decrease')}
            increaseLabel={t('style.increase')}
            format={(v) => `${v}px`}
            onChange={(fontSize) => set({ fontSize })}
          />
        </Row>
        <Row title={t('style.lineHeight')}>
          <StepperRange
            value={settings.lineHeight}
            min={1.4}
            max={2.4}
            step={0.05}
            defaultValue={DEFAULT_SETTINGS.lineHeight}
            label={t('style.lineHeight')}
            decreaseLabel={t('style.decrease')}
            increaseLabel={t('style.increase')}
            format={(v) => v.toFixed(2)}
            onChange={(lineHeight) => set({ lineHeight })}
          />
        </Row>
        <Row title={t('style.letterSpacing')}>
          <StepperRange
            value={settings.letterSpacing}
            min={0}
            max={0.08}
            step={0.01}
            defaultValue={DEFAULT_SETTINGS.letterSpacing}
            label={t('style.letterSpacing')}
            decreaseLabel={t('style.decrease')}
            increaseLabel={t('style.increase')}
            format={(v) => `${v.toFixed(2)}em`}
            onChange={(letterSpacing) => set({ letterSpacing })}
          />
        </Row>
      </Card>
    </div>
  )
}
