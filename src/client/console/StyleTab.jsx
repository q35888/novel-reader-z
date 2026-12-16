import React, { useRef, useState } from 'react'
import { api } from '../core/api.js'
import { store } from '../core/store.js'
import { useStore } from '../core/useStore.js'
import { FONT_FAMILIES } from '../../shared/defaults.js'
import { fontStack } from '../../shared/fonts.js'
import { Btn, Card, Row, Segmented } from './ui.jsx'

export function StyleTab({ t }) {
  const { settings } = useStore()
  const [note, setNote] = useState('')
  // 自定义字体名先在这里打字，提交时才写进设置，避免空格被逐字裁掉
  const [custom, setCustom] = useState(settings.customFont)
  const fileRef = useRef(null)
  const set = (patch) => store.updateSettings(patch)
  const preview = fontStack(
    settings.fontFamily === 'custom' ? { ...settings, customFont: custom } : settings,
  )

  const exportBackup = async () => {
    try {
      const data = await api.backup(false)
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `novel-reader-${new Date().toISOString().slice(0, 10)}.json`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      setNote(t('style.export.done'))
    } catch (cause) {
      setNote(cause.message || t('style.fail'))
    }
  }

  const restoreBackup = async (file) => {
    try {
      const text = await file.text()
      const result = await api.restore(JSON.parse(text))
      await store.load()
      setNote(t('style.restore.done', { count: result.merged }))
    } catch (cause) {
      setNote(cause.message || t('style.fail'))
    }
  }

  return (
    <div className="nr-pane">
      <Card>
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
              min="12"
              max="18"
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
              min="1.5"
              max="2.2"
              step="0.05"
              value={settings.lineHeight}
              aria-label={t('style.lineHeight')}
              onChange={(event) => set({ lineHeight: Number(event.target.value) })}
            />
            <span className="nr-range-val nr-num">{settings.lineHeight.toFixed(2)}</span>
          </div>
        </Row>
        <Row title={t('style.fontFamily')}>
          <div className="nr-grid" data-align="end">
            {FONT_FAMILIES.map((value) => (
              <button
                key={value}
                type="button"
                className="nr-chip-btn"
                data-on={settings.fontFamily === value ? 'true' : 'false'}
                aria-pressed={settings.fontFamily === value}
                onClick={() => set({ fontFamily: value })}
              >
                {t(`style.fontFamily.${value}`)}
              </button>
            ))}
          </div>
        </Row>
        {settings.fontFamily === 'custom' ? (
          <Row title={t('style.customFont')} desc={t('style.customFont.hint')}>
            <input
              className="nr-input"
              value={custom}
              maxLength={80}
              placeholder={t('style.customFont.placeholder')}
              aria-label={t('style.customFont')}
              onChange={(event) => setCustom(event.target.value)}
              onBlur={() => set({ customFont: custom })}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.currentTarget.blur()
              }}
            />
          </Row>
        ) : null}
      </Card>

      <div style={{ height: 10 }} />
      <div className="nr-preview">
        <p
          className="nr-preview-text"
          style={{
            fontSize: `${settings.fontSize}px`,
            lineHeight: settings.lineHeight,
            fontFamily: preview,
          }}
        >
          {t('style.preview.sample')}
        </p>
      </div>

      <div style={{ height: 10 }} />
      <Card>
        <Row title={t('style.backup')} desc={t('style.backup.hint')}>
          <Btn onClick={exportBackup}>{t('style.export')}</Btn>
          <Btn onClick={() => fileRef.current?.click()}>{t('style.restore')}</Btn>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (file) restoreBackup(file)
            }}
          />
        </Row>
      </Card>
      {note ? <div className="nr-note" style={{ marginTop: 8 }}>{note}</div> : null}
    </div>
  )
}
