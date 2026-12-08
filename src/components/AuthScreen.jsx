import { useState } from 'react'

/**
 * Sign in / create account. Shown whenever nobody is signed in, because the
 * workout now lives in the account rather than only on the device. New visitors
 * land on create account; signing in is the small link underneath.
 */
export default function AuthScreen({ onSignIn, onSignUp }) {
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
        setNotice('Account created. Check your email for the confirmation link, then sign in here.')
        setMode('signin')
        setPassword('')
      }
    } catch (err) {
      setError(err?.message || 'Something went wrong. Try again.')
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
        <div className="auth-brand">
          <div className="brand-mark"><i className="bi bi-lightning-charge-fill"></i></div>
          <div className="brand-text">IRON <span>TRACK</span></div>
        </div>

        <div className="auth-eyebrow">Your account</div>
        <h1 className="auth-title">{isSignIn ? 'WELCOME BACK' : 'CREATE YOUR ACCOUNT'}</h1>
        <p className="auth-sub">
          {isSignIn
            ? 'Sign in to load your program and keep every set you log.'
            : 'One account keeps your program on every device you train with.'}
        </p>

        <form className="auth-form" onSubmit={submit}>
          {!isSignIn && (
            <label className="auth-field">
              <span>Name</span>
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
            <span>Email</span>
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
            <span>Password</span>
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
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true"></i>
              </button>
            </div>
          </label>

          {error && (
            <div className="auth-alert error" role="alert">
              <i className="bi bi-exclamation-triangle-fill"></i>
              <span>{error}</span>
            </div>
          )}
          {notice && (
            <div className="auth-alert notice" role="status">
              <i className="bi bi-envelope-check-fill"></i>
              <span>{notice}</span>
            </div>
          )}

          <button className="btn btn-primary auth-submit" type="submit" disabled={busy}>
            {busy ? 'Working...' : isSignIn ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">
          {isSignIn ? 'No account yet?' : 'Already have an account?'}{' '}
          <button type="button" onClick={switchMode}>
            {isSignIn ? 'Create one' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  )
}
