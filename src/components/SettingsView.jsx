import { useRef, useState } from 'react'
import Modal from './Modal.jsx'
import { normaliseWorkoutData } from '../utils/helpers.js'

export default function SettingsView({ days, replaceAll, loadLatest, resetToDefault, onToast, userEmail, onSignOut }) {
  const fileInputRef = useRef(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [confirmSignOut, setConfirmSignOut] = useState(false)
  const [importError, setImportError] = useState('')
  const [importNotice, setImportNotice] = useState('')
  const [busy, setBusy] = useState(false)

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
      onToast('Workout exported from your account')
    } else {
      onToast('Account could not be reached, so the copy on this screen was exported', 'error')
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
      onToast('Workout data reset')
    } catch (err) {
      onToast(`Reset failed: ${err.message}`, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <h1 className="page-title">Settings</h1>
      <p className="page-subtitle">Manage your account and data.</p>

      <div className="card">
        <div className="settings-row">
          <div>
            <h4>Account</h4>
            <p>Signed in as {userEmail || 'your account'}. Your program is saved to this account, so it follows you to any device.</p>
          </div>
          <button className="btn btn-outline" onClick={() => setConfirmSignOut(true)}>
            <i className="bi bi-box-arrow-right"></i> Sign out
          </button>
        </div>
      </div>

      <div className="card">
        <div className="settings-row">
          <div>
            <h4>Export Workout</h4>
            <p>Download your full program — days, exercises, and sets — as a JSON file.</p>
          </div>
          <button className="btn btn-outline" onClick={exportData} disabled={busy}>
            <i className="bi bi-download"></i> Export
          </button>
        </div>

        <div className="settings-row">
          <div>
            <h4>Import Workout</h4>
            <p>Restore a previously exported JSON backup. This replaces your current program.</p>
          </div>
          <button className="btn btn-outline" onClick={triggerImport} disabled={busy}>
            <i className="bi bi-upload"></i> Import
          </button>
          <input ref={fileInputRef} type="file" accept="application/json" hidden onChange={handleImport} />
        </div>

        {importError && (
          <div className="import-alert error" role="alert">
            <i className="bi bi-exclamation-triangle-fill"></i>
            <div>
              <strong>Import failed</strong>
              <p>{importError}</p>
            </div>
          </div>
        )}

        {importNotice && !importError && (
          <div className="import-alert notice" role="status">
            <i className="bi bi-info-circle-fill"></i>
            <div>
              <strong>Import complete</strong>
              <p>{importNotice}</p>
            </div>
          </div>
        )}

        <div className="settings-row">
          <div>
            <h4>Reset All Workout Data</h4>
            <p>Wipes every day, exercise, and set back to the default 7-day empty program. This cannot be undone.</p>
          </div>
          <button className="btn btn-danger" onClick={() => setConfirmReset(true)} disabled={busy}>
            <i className="bi bi-arrow-counterclockwise"></i> Reset
          </button>
        </div>
      </div>

      {confirmSignOut && (
        <Modal
          title="Do you want to sign out?"
          message="Your program stays saved in your account, and you can sign back in any time."
          confirmLabel="Sign out"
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
          title="Reset everything?"
          message="This will permanently delete all your days, exercises, and sets from your account, and restore the default 7-day program. This action cannot be undone."
          confirmLabel="Yes, Reset"
          onConfirm={handleReset}
          onCancel={() => setConfirmReset(false)}
        />
      )}
    </div>
  )
}
