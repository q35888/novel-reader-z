import React, { useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../core/api.js'
import { previewRestore } from '../core/backup.js'
import { store } from '../core/store.js'
import { Btn, Card, Row } from './ui.jsx'

export function BackupCard({ t, busy, perform, state }) {
  const fileRef = useRef(null)
  const review = useRef(null)
  const [candidate, setCandidate] = useState(null)
  const [receipt, setReceipt] = useState(null)
  // 选文件后若进度或书架变化，按最新快照重新估算，避免确认时用旧数字。
  const preview = useMemo(() => {
    if (!candidate) return { plan: null, error: '' }
    try {
      return { plan: previewRestore(candidate.data, state), error: '' }
    } catch (cause) {
      return { plan: null, error: cause?.message || t('backup.invalid') }
    }
  }, [candidate, state, t])
  const plan = preview.plan
  const changes = plan && (plan.added > 0 || plan.merged > 0)
  useEffect(() => {
    if (candidate) review.current?.focus()
  }, [candidate])

  const exportBackup = () => perform(t('style.export'), async () => {
    const data = await api.backup(false)
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `novel-reader-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    return t('style.export.done')
  })

  const inspectFile = file => perform(t('console.loading'), async () => {
    setCandidate(null)
    setReceipt(null)
    if (file.size > 18 * 1024 * 1024) throw new Error(t('backup.tooLarge'))
    let data
    try {
      data = JSON.parse(await file.text())
    } catch {
      throw new Error(t('backup.invalid'))
    }
    previewRestore(data, store.state)
    setCandidate({ name: file.name, data })
  })

  const restore = () => perform(t('backup.restoring'), async () => {
    const result = await store.restore(candidate.data)
    setCandidate(null)
    setReceipt(result)
    return t('backup.finished')
  })

  return (
    <Card>
      <Row title={t('style.backup')} desc={t('style.backup.hint')}>
        <Btn disabled={busy} onClick={exportBackup}>{t('style.export')}</Btn>
        <Btn disabled={busy} onClick={() => fileRef.current?.click()}>{t('style.restore')}</Btn>
        <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={event => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (file) inspectFile(file)
        }} />
      </Row>
      {candidate && preview.error && <div className="nr-alert" role="alert">
        <span>{preview.error}</span>
        <Btn disabled={busy} onClick={() => setCandidate(null)}>{t('common.close')}</Btn>
      </div>}
      {candidate && plan && <div ref={review} tabIndex={-1} role="group" className="nr-restore" aria-label={t('backup.preview')}>
        <strong>{t('backup.preview')} · {candidate.name}</strong>
        <div>{t('backup.counts', plan)}</div>
        {plan.kept > 0 && <div>{t('backup.kept', plan)}</div>}
        {plan.skipped > 0 && <div>{t('backup.missing')}</div>}
        <div>{changes ? t('backup.rule') : t('backup.unchanged')}</div>
        <div className="nr-grid" data-align="end">
          <Btn disabled={busy} onClick={() => setCandidate(null)}>{changes ? t('common.cancel') : t('common.close')}</Btn>
          {changes && <Btn disabled={busy} tone="primary" onClick={restore}>{t('backup.confirm')}</Btn>}
        </div>
      </div>}
      {receipt && <div className="nr-restore" role="status">
        <div>{t('backup.finished')} · {t('backup.counts', receipt)}</div>
        {receipt.skipped > 0 && <div>{t('backup.missing')}</div>}
      </div>}
    </Card>
  )
}
