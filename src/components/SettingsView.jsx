import { useRef, useState } from 'react'
import Modal from './Modal.jsx'
import { normaliseWorkoutData } from '../utils/helpers.js'
import { LANGUAGES, useT } from '../i18n/index.jsx'

export default function SettingsView({ days, replaceAll, loadLatest, resetToDefault, onToast, userEmail, onSignOut, arabicName = '', onSaveArabicName }) {
  const { t, lang, setLang } = useT()
  const [nameDraft, setNameDraft] = useState(arabicName || '')
  const [savingName, setSavingName] = useState(false)
  const nameChanged = nameDraft.trim() !== (arabicName || '').trim()
  const fileInputRef = useRef(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [confirmSignOut, setConfirmSignOut] = useState(false)
  const [importError, setImportError] = useState('')
  const [importNotice, setImportNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const saveArabicName = async () => {
    if (!nameChanged) return
    const value = nameDraft.trim()
    setSavingName(true)
    const result = await onSaveArabicName?.({ arabic_name: value })
    setSavingName(false)
    if (result?.error) {
      onToast(t('settings.arabicNameFailed'), 'error')
      return
    }
    onToast(value ? t('settings.arabicNameSaved') : t('settings.arabicNameCleared'))
  }

  const exportData = async () => {
    setBusy(true)
    let fromAccount = null
    try {
      fromAccount = (await loadLatest?.()) || null
    } finally {
      setBusy(false)
    }

    const payload = { days: fromAccount || days, exportedAt: new Date().toISOString() }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `iron-track-backup-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)

    if (fromAccount) {
      onToast(t('settings.exportToast'))
    } else {
      onToast(t('settings.exportFallback'), 'error')
    }
  }

  const triggerImport = () => fileInputRef.current?.click()

  const handleImport = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImportError('')
    setImportNotice('')

    const reader = new FileReader()
    reader.onload = async () => {
      let parsed
      try {
        parsed = JSON.parse(reader.result)
      } catch {
        const message = `"${file.name}" is not valid JSON, so nothing was imported. Your current program is unchanged.`
        setImportError(message)
        onToast('Import failed - file is not valid JSON', 'error')
        return
      }

      const result = normaliseWorkoutData(parsed)
      if (!result.ok) {
        const message = `"${file.name}" could not be imported because ${result.error} Nothing was changed - your current program is intact.`
        setImportError(message)
        onToast('Import failed - file is unusable', 'error')
        return
      }

      setBusy(true)
      try {
        await replaceAll(result.days)
      } catch (err) {
        setBusy(false)
        setImportError(`"${file.name}" was read, but saving it to your account failed: ${err.message}. Your previous program is still in your account.`)
        onToast('Import failed - could not save to your account', 'error')
        return
      }
      setBusy(false)

      const dayCount = result.days.length
      const exerciseCount = result.days.reduce((n, d) => n + d.exercises.length, 0)
      const summary = `Imported ${dayCount} day${dayCount === 1 ? '' : 's'} and ${exerciseCount} exercise${exerciseCount === 1 ? '' : 's'}.`

      if (result.repairs.length > 0) {
        setImportNotice(`${summary} ${result.repairs.length} incomplete record${result.repairs.length === 1 ? ' was' : 's were'} repaired with defaults: ${result.repairs.join('; ')}.`)
        onToast('Workout imported - some records repaired', 'success')
      } else {
        setImportNotice(summary)
        onToast('Workout imported successfully')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const handleReset = async () => {
    setConfirmReset(false)
    setBusy(true)
    try {
      await resetToDefault()
      onToast(t('settings.resetToast'))
    } catch (err) {
      onToast(t('settings.resetFailed', { message: err.message }), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <h1 className="page-title">{t('settings.title')}</h1>
      <p className="page-subtitle">{t('settings.subtitle')}</p>

      <div className="card">
        <div className="settings-row">
          <div>
            <h4>{t('settings.account')}</h4>
            <p>{t('settings.signedInAs', { email: userEmail || 'your account' })}</p>
          </div>
          <button className="btn btn-outline" onClick={() => setConfirmSignOut(true)}>
            <i className="bi bi-box-arrow-right"></i> {t('settings.signOut')}
          </button>
        </div>

        <div className="settings-row">
          <div>
            <h4>{t('settings.language')}</h4>
            <p>{t('settings.languageCopy')}</p>
          </div>
          <div className="lang-switch" role="group" aria-label={t('settings.language')}>
            {LANGUAGES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`chip ${lang === item.id ? 'active' : ''}`}
                onClick={() => setLang(item.id)}
                aria-pressed={lang === item.id}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-row">
          <div>
            <h4>{t('settings.arabicNameTitle')}</h4>
            <p>{t('settings.arabicNameCopy')}</p>
          </div>
          <div className="name-field">
            <input
              className="settings-input"
              type="text"
              dir="rtl"
              maxLength={40}
              value={nameDraft}
              placeholder={t('settings.arabicNamePlaceholder')}
              aria-label={t('settings.arabicNameTitle')}
              onChange={(e) => setNameDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') saveArabicName() }}
            />
            <button className="btn btn-outline" onClick={saveArabicName} disabled={savingName || !nameChanged}>
              {t('settings.arabicNameSave')}
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="settings-row">
          <div>
            <h4>{t('settings.exportTitle')}</h4>
            <p>{t('settings.exportCopy')}</p>
          </div>
          <button className="btn btn-outline" onClick={exportData} disabled={busy}>
            <i className="bi bi-download"></i> {t('settings.export')}
          </button>
        </div>

        <div className="settings-row">
          <div>
            <h4>{t('settings.importTitle')}</h4>
            <p>{t('settings.importCopy')}</p>
          </div>
          <button className="btn btn-outline" onClick={triggerImport} disabled={busy}>
            <i className="bi bi-upload"></i> {t('settings.import')}
          </button>
          <input ref={fileInputRef} type="file" accept="application/json" hidden onChange={handleImport} />
        </div>

        {importError && (
          <div className="import-alert error" role="alert">
            <i className="bi bi-exclamation-triangle-fill"></i>
            <div>
              <strong>{t('settings.importFailed')}</strong>
              <p>{importError}</p>
            </div>
          </div>
        )}

        {importNotice && !importError && (
          <div className="import-alert notice" role="status">
            <i className="bi bi-info-circle-fill"></i>
            <div>
              <strong>{t('settings.importComplete')}</strong>
              <p>{importNotice}</p>
            </div>
          </div>
        )}

        <div className="settings-row">
          <div>
            <h4>{t('settings.resetTitle')}</h4>
            <p>{t('settings.resetCopy')}</p>
          </div>
          <button className="btn btn-danger" onClick={() => setConfirmReset(true)} disabled={busy}>
            <i className="bi bi-arrow-counterclockwise"></i> {t('settings.reset')}
          </button>
        </div>
      </div>

      {confirmSignOut && (
        <Modal
          title={t('settings.signOutTitle')}
          message={t('settings.signOutMessage')}
          confirmLabel={t('settings.signOut')}
          cancelLabel={t('common.cancel')}
          danger={false}
          onConfirm={() => {
            setConfirmSignOut(false)
            onSignOut()
          }}
          onCancel={() => setConfirmSignOut(false)}
        />
      )}

      {confirmReset && (
        <Modal
          title={t('settings.resetModalTitle')}
          message={t('settings.resetMessage')}
          confirmLabel={t('settings.resetConfirm')}
          cancelLabel={t('common.cancel')}
          onConfirm={handleReset}
          onCancel={() => setConfirmReset(false)}
        />
      )}
    </div>
  )
}
