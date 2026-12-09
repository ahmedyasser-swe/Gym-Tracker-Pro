import { useEffect, useRef, useState } from 'react'
import Modal from './Modal.jsx'
import { normaliseWorkoutData } from '../utils/helpers.js'
import { programName } from '../utils/helpers.js'
import { LANGUAGES, useT } from '../i18n/index.jsx'
import { ADMIN_PATH, ADMIN_USER_ID } from '../lib/admin.js'
import { MEDIA_CREDIT } from '../data/exerciseMedia.js'
import { useDialogFocus } from '../hooks/useDialogFocus.js'
import {
  animationState,
  clearAnimations,
  downloadAllAnimations,
  storedAnimations,
  subscribeAnimations,
} from '../lib/animationCache.js'

/** New password for the signed-in account, in a dialog of its own. */
function ChangePasswordModal({ onClose, onSave }) {
  const { t } = useT()
  const boxRef = useRef(null)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useDialogFocus(boxRef, onClose)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (password.length < 6) {
      setError(t('auth.errPassword'))
      return
    }
    if (password !== confirm) {
      setError(t('auth.errMismatch'))
      return
    }
    setBusy(true)
    const result = await onSave(password)
    setBusy(false)
    if (result?.error) setError(result.error)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        ref={boxRef}
        className="modal-box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pw-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h3 id="pw-title">{t('settings.passwordModalTitle')}</h3>
        <p>{t('settings.passwordModalBody')}</p>
        <form className="modal-form" onSubmit={submit}>
          <label className="auth-field">
            <span>{t('auth.newPassword')}</span>
            <div className="auth-password">
              <input
                className="auth-input"
                type={show ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={6}
                required
              />
              <button
                className="auth-eye"
                type="button"
                onClick={() => setShow((shown) => !shown)}
                aria-label={show ? t('auth.hidePassword') : t('auth.showPassword')}
                aria-pressed={show}
              >
                <i className={`bi ${show ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true"></i>
              </button>
            </div>
          </label>
          <label className="auth-field">
            <span>{t('auth.repeatPassword')}</span>
            <input
              className="auth-input"
              type={show ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              minLength={6}
              required
            />
          </label>
          {error && (
            <div className="auth-alert error" role="alert">
              <i className="bi bi-exclamation-triangle-fill"></i>
              <span>{error.startsWith('auth.') ? t(error) : error}</span>
            </div>
          )}
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose} data-dialog-initial>{t('common.cancel')}</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? t('auth.working') : t('settings.passwordSave')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function SettingsView({
  days,
  replaceAll,
  loadLatest,
  resetToDefault,
  onToast,
  userEmail,
  userId,
  onSignOut,
  onUpdatePassword,
  appliedProgram,
  onOpenPrograms,
}) {
  const { t, lang, setLang } = useT()
  // Only his own account draws this link; every other account never has it in
  // the page at all, not just hidden.
  const isOwner = Boolean(userId) && userId === ADMIN_USER_ID
  const fileInputRef = useRef(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [confirmSignOut, setConfirmSignOut] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [importError, setImportError] = useState('')
  const [importNotice, setImportNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [animations, setAnimations] = useState(animationState())
  const [stored, setStored] = useState({ ready: false, count: 0, bytes: 0, total: 0, supported: true })

  // The download lives outside this component, so it keeps running if the user
  // leaves Settings, and the progress shown here always matches it.
  useEffect(() => subscribeAnimations(setAnimations), [])

  useEffect(() => {
    let alive = true
    storedAnimations().then((info) => {
      if (alive) setStored(info)
    })
    return () => {
      alive = false
    }
  }, [animations.status, animations.done])

  const sizeLabel = (bytes) => {
    const mb = bytes / (1024 * 1024)
    const text = mb >= 0.1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
    // Isolated so a Latin size reads left to right inside Arabic text.
    return `\u2066${text}\u2069`
  }

  const handleClearAnimations = async () => {
    await clearAnimations()
    setStored(await storedAnimations())
    onToast(t('settings.animCleared'))
  }

  const animPercent = animations.total > 0 ? Math.round((animations.done / animations.total) * 100) : 0
  const animRunning = animations.status === 'running'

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
            <h4>{t('settings.passwordTitle')}</h4>
            <p>{t('settings.passwordCopy')}</p>
          </div>
          <button className="btn btn-outline" onClick={() => setPasswordOpen(true)} disabled={busy}>
            <i className="bi bi-shield-lock"></i> {t('settings.passwordChange')}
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
      </div>

      <div className="card">
        <div className="settings-row">
          <div>
            <h4>{t('settings.programTitle')}</h4>
            <p>
              {appliedProgram
                ? t('settings.programFollowing', { name: programName(appliedProgram, t) })
                : t('settings.programNone')}
            </p>
          </div>
          <button className="btn btn-outline" onClick={onOpenPrograms}>
            <i className="bi bi-collection"></i>{' '}
            {appliedProgram ? t('settings.programChange') : t('settings.programBrowse')}
          </button>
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

      <div className="card">
        <div className="settings-row">
          <div>
            <h4>{t('settings.animTitle')}</h4>
            <p>{t('settings.animCopy')}</p>
          </div>
          <button
            className="btn btn-outline"
            onClick={downloadAllAnimations}
            disabled={animRunning || !stored.supported}
          >
            <i className="bi bi-cloud-arrow-down"></i> {t('settings.animDownload')}
          </button>
        </div>

        {animRunning && (
          <div className="anim-progress" role="status" aria-live="polite">
            <div className="anim-progress-track">
              <span className="anim-progress-fill" style={{ width: `${animPercent}%` }} />
            </div>
            <p>{t('settings.animDownloading', { done: animations.done, total: animations.total })}</p>
          </div>
        )}

        {animations.status === 'error' && (
          <div className="import-alert error" role="alert">
            <i className="bi bi-exclamation-triangle-fill"></i>
            <div>
              <strong>{t('settings.animFailedTitle')}</strong>
              <p>{t('settings.animFailed', { message: animations.error })}</p>
            </div>
          </div>
        )}

        <div className="settings-row">
          <div>
            <p>
              {!stored.supported
                ? t('settings.animUnsupported')
                : stored.count === 0
                  ? t('settings.animStoredNone')
                  : t('settings.animStored', {
                      count: stored.count,
                      total: stored.total,
                      size: sizeLabel(stored.bytes),
                    })}
            </p>
          </div>
          <button
            className="btn btn-danger"
            onClick={handleClearAnimations}
            disabled={animRunning || stored.count === 0}
          >
            <i className="bi bi-trash3"></i> {t('settings.animClear')}
          </button>
        </div>
      </div>

      {isOwner && (
        <p className="settings-admin-link">
          <a href={ADMIN_PATH}>
            <i className="bi bi-inbox" aria-hidden="true"></i> {t('settings.adminLink')}
          </a>
        </p>
      )}

      <div className="settings-credit">
        <i className="bi bi-info-circle" aria-hidden="true"></i>
        <p>
          <b>{t('settings.creditTitle')}.</b> {t('settings.creditText')}{' '}
          <a href={MEDIA_CREDIT.datasetUrl} target="_blank" rel="noreferrer noopener">
            {t('settings.creditDataset')}
          </a>
          <span className="settings-credit-sep">·</span>
          <a href={MEDIA_CREDIT.licenceUrl} target="_blank" rel="noreferrer noopener">
            <span className="ltr-num">CC BY 4.0</span>
          </a>
        </p>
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

      {passwordOpen && (
        <ChangePasswordModal
          onClose={() => setPasswordOpen(false)}
          onSave={async (password) => {
            const result = await onUpdatePassword(password)
            if (!result?.error) {
              setPasswordOpen(false)
              onToast(t('settings.passwordSaved'))
            }
            return result
          }}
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
