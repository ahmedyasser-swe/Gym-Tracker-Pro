import { useState } from 'react'
import { LANGUAGES, useT } from '../i18n/index.jsx'

/**
 * Sign in, create account, or ask for a reset link. Shown whenever nobody is
 * signed in, because the workout lives in the account rather than only on the
 * device. New visitors land on create account; signing in and the reset link
 * are the small links underneath.
 */
export default function AuthScreen({ onSignIn, onSignUp, onResetPassword, onResendConfirmation }) {
  const { t, lang, setLang } = useT()
  const [mode, setMode] = useState('signup')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [resend, setResend] = useState('idle')

  const isSignIn = mode === 'signin'
  const isForgot = mode === 'forgot'

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    setResend('idle')
    setBusy(true)
    try {
      if (isForgot) {
        const result = await onResetPassword(email)
        if (result?.error) {
          setError(result.error)
          return
        }
        setNotice(t('auth.resetSent'))
        return
      }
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

  const switchMode = (next) => {
    setMode(next)
    setShowPassword(false)
    setError('')
    setNotice('')
    setResend('idle')
  }

  // A mistyped address is the common reason a confirmation never arrives, so
  // the email is kept and editable rather than cleared.
  const useDifferentEmail = () => {
    setEmail('')
    setPassword('')
    setError('')
    setNotice('')
    setResend('idle')
    setMode('signup')
  }

  const sendResend = async () => {
    setResend('sending')
    const result = await onResendConfirmation(email)
    if (result?.error) {
      setResend('idle')
      setError(result.error)
      return
    }
    setResend('sent')
    setNotice(t('auth.resendSent'))
    setError('')
  }

  const title = isForgot ? t('auth.forgotTitle') : isSignIn ? t('auth.welcomeTitle') : t('auth.createTitle')
  const subtitle = isForgot ? t('auth.forgotSub') : isSignIn ? t('auth.signinSub') : t('auth.createSub')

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
        <h1 className="auth-title">{title}</h1>
        <p className="auth-sub">{subtitle}</p>

        <form className="auth-form" onSubmit={submit}>
          {mode === 'signup' && (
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

          {!isForgot && (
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
          )}

          {error && (
            <div className="auth-alert error" role="alert">
              <i className="bi bi-exclamation-triangle-fill"></i>
              <span>{error.startsWith('auth.') ? t(error) : error}</span>
            </div>
          )}

          {error === 'auth.errUnconfirmed' && (
            <div className="auth-fix">
              <button className="btn btn-outline auth-fix-btn" type="button" onClick={sendResend} disabled={resend === 'sending' || resend === 'sent'}>
                <i className="bi bi-envelope-arrow-up"></i>{' '}
                {resend === 'sending' ? t('auth.resendSending') : resend === 'sent' ? t('auth.resendSentShort') : t('auth.resendConfirm')}
              </button>
              <button className="auth-fix-link" type="button" onClick={useDifferentEmail}>
                {t('auth.differentEmail')}
              </button>
            </div>
          )}

          {notice && (
            <div className="auth-alert notice" role="status">
              <i className="bi bi-envelope-check-fill"></i>
              <span>{notice}</span>
            </div>
          )}

          <button className="btn btn-primary auth-submit" type="submit" disabled={busy}>
            {busy ? t('auth.working') : isForgot ? t('auth.sendReset') : isSignIn ? t('auth.signIn') : t('auth.create')}
          </button>

          {isSignIn && (
            <button className="auth-forgot" type="button" onClick={() => switchMode('forgot')}>
              {t('auth.forgotLink')}
            </button>
          )}
        </form>

        <p className="auth-switch">
          {isForgot ? (
            <button type="button" onClick={() => switchMode('signin')}>
              {t('auth.backToSignIn')}
            </button>
          ) : (
            <>
              {isSignIn ? t('auth.needAccount') : t('auth.haveAccount')}{' '}
              <button type="button" onClick={() => switchMode(isSignIn ? 'signup' : 'signin')}>
                {isSignIn ? t('auth.createLink') : t('auth.signInLink')}
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  )
}
