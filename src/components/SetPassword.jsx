import { useState } from 'react'
import { useT } from '../i18n/index.jsx'

/**
 * Shown when someone arrives from a password recovery link. The link has
 * already signed them in, so all that is left is the new password; saving it
 * takes them straight into the app.
 */
export default function SetPassword({ email, onSave, onCancel }) {
  const { t } = useT()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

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
    try {
      const result = await onSave(password)
      if (result?.error) setError(result.error)
    } catch (err) {
      setError(err?.message || t('auth.genericError'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-eyebrow">{t('auth.eyebrow')}</div>
        <h1 className="auth-title">{t('auth.newPasswordTitle')}</h1>
        <p className="auth-sub">{email ? t('auth.newPasswordSub', { email }) : t('auth.newPasswordSubNoEmail')}</p>

        <form className="auth-form" onSubmit={submit}>
          <label className="auth-field">
            <span>{t('auth.newPassword')}</span>
            <div className="auth-password">
              <input
                className="auth-input"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={6}
                required
              />
              <button
                className="auth-eye"
                type="button"
                onClick={() => setShowPassword((shown) => !shown)}
                aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                aria-pressed={showPassword}
                title={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
              >
                <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true"></i>
              </button>
            </div>
          </label>

          <label className="auth-field">
            <span>{t('auth.repeatPassword')}</span>
            <input
              className="auth-input"
              type={showPassword ? 'text' : 'password'}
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

          <button className="btn btn-primary auth-submit" type="submit" disabled={busy}>
            {busy ? t('auth.working') : t('auth.savePassword')}
          </button>
        </form>

        <p className="auth-switch">
          <button type="button" onClick={onCancel}>
            {t('auth.backToSignIn')}
          </button>
        </p>
      </div>
    </div>
  )
}
