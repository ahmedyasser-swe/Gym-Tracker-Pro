import { useState } from 'react'
import { LANGUAGES, useT } from '../i18n/index.jsx'

/**
 * Sign in / create account. Shown whenever nobody is signed in, because the
 * workout now lives in the account rather than only on the device. New visitors
 * land on create account; signing in is the small link underneath.
 */
export default function AuthScreen({ onSignIn, onSignUp }) {
  const { t, lang, setLang } = useT()
  const [mode, setMode] = useState('signup')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const isSignIn = mode === 'signin'

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    setBusy(true)
    try {
      const result = isSignIn ? await onSignIn(email, password) : await onSignUp(email, password, fullName)
      if (result?.error) {
        setError(result.error)
        return
      }
      if (result?.needsConfirmation) {
        setNotice(t('auth.createdCheck'))
        setMode('signin')
        setPassword('')
      }
    } catch (err) {
      setError(err?.message || t('auth.genericError'))
    } finally {
      setBusy(false)
    }
  }

  const switchMode = () => {
    setMode(isSignIn ? 'signup' : 'signin')
    setShowPassword(false)
    setError('')
    setNotice('')
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-top">
          <div className="auth-brand">
            <div className="brand-mark"><i className="bi bi-lightning-charge-fill"></i></div>
            <div className="brand-text">IRON <span>TRACK</span></div>
          </div>
          <div className="auth-lang" role="group" aria-label={t('settings.language')}>
            {LANGUAGES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`auth-lang-btn ${lang === item.id ? 'active' : ''}`}
                onClick={() => setLang(item.id)}
                aria-pressed={lang === item.id}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="auth-eyebrow">{t('auth.eyebrow')}</div>
        <h1 className="auth-title">{isSignIn ? t('auth.welcomeTitle') : t('auth.createTitle')}</h1>
        <p className="auth-sub">
          {isSignIn ? t('auth.signinSub') : t('auth.createSub')}
        </p>

        <form className="auth-form" onSubmit={submit}>
          {!isSignIn && (
            <label className="auth-field">
              <span>{t('auth.name')}</span>
              <input
                className="auth-input"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                required
              />
            </label>
          )}

          <label className="auth-field">
            <span>{t('auth.email')}</span>
            <input
              className="auth-input"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label className="auth-field">
            <span>{t('auth.password')}</span>
            <div className="auth-password">
              <input
                className="auth-input"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isSignIn ? 'current-password' : 'new-password'}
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

          {error && (
            <div className="auth-alert error" role="alert">
              <i className="bi bi-exclamation-triangle-fill"></i>
              <span>{error.startsWith('auth.') ? t(error) : error}</span>
            </div>
          )}
          {notice && (
            <div className="auth-alert notice" role="status">
              <i className="bi bi-envelope-check-fill"></i>
              <span>{notice}</span>
            </div>
          )}

          <button className="btn btn-primary auth-submit" type="submit" disabled={busy}>
            {busy ? t('auth.working') : isSignIn ? t('auth.signIn') : t('auth.create')}
          </button>
        </form>

        <p className="auth-switch">
          {isSignIn ? t('auth.needAccount') : t('auth.haveAccount')}{' '}
          <button type="button" onClick={switchMode}>
            {isSignIn ? t('auth.createLink') : t('auth.signInLink')}
          </button>
        </p>
      </div>
    </div>
  )
}
