import { useCallback, useEffect, useState } from 'react'
import { supabase, supabaseConfigured } from '../lib/supabase.js'

// Returns a copy key, so the screen can show the message in the language the
// app is in. Anything unrecognised comes back as the raw text from the service.
export function authErrorKey(message) {
  const text = String(message || '')
  if (/invalid login credentials/i.test(text)) return 'auth.errInvalid'
  if (/email not confirmed/i.test(text)) return 'auth.errUnconfirmed'
  if (/user already registered/i.test(text)) return 'auth.errExists'
  if (/password should be at least/i.test(text)) return 'auth.errPassword'
  if (/unable to validate email/i.test(text)) return 'auth.errEmail'
  if (/rate limit|too many/i.test(text)) return 'auth.errRate'
  if (/fetch|network/i.test(text)) return 'auth.errNetwork'
  if (/redirect.*not allowed|invalid.*redirect/i.test(text)) return 'auth.errRedirect'
  return text ? '' : 'auth.genericError'
}

// A password recovery link comes back as #access_token=...&type=recovery. The
// Supabase client consumes that hash while it starts up, so the flag is read
// from the address bar as early as possible and cleared once the new password
// is set, so a reload does not land the person back on that screen.
function readRecoveryHash() {
  try {
    return /(^|[#&])type=recovery(&|$)/.test(window.location.hash || '')
  } catch {
    return false
  }
}

export function clearRecoveryHash() {
  try {
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
    }
  } catch {
    // an older browser keeps the hash; the screen is already dismissed in state
  }
}

/** Where a recovery link should send the person back to. */
export function recoveryRedirect() {
  try {
    return `${window.location.origin}${window.location.pathname}`
  } catch {
    return undefined
  }
}

/**
 * Session state for the whole app: who is signed in, and the account calls the
 * screens need - sign in, sign up, sign out, reset, resend, new password.
 */
export function useAuth() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(supabaseConfigured)
  const [error, setError] = useState('')
  // True while the person is holding a recovery link and has not set a new
  // password yet. The app shows the set-a-password screen instead of the app.
  const [recovery, setRecovery] = useState(() => (supabase ? readRecoveryHash() : false))

  useEffect(() => {
    if (!supabase) return undefined

    let active = true
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return
        setSession(data?.session ?? null)
        setLoading(false)
      })
      .catch(() => {
        if (active) setLoading(false)
      })

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession ?? null)
      setLoading(false)
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
      if (event === 'SIGNED_OUT') setRecovery(false)
    })

    return () => {
      active = false
      listener?.subscription?.unsubscribe()
    }
  }, [])

  const signIn = useCallback(async (email, password) => {
    setError('')
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: String(email || '').trim(),
      password,
    })
    if (signInError) {
      const message = authErrorKey(signInError.message) || signInError.message
      setError(message)
      return { error: message }
    }
    return { error: '' }
  }, [])

  const signUp = useCallback(async (email, password, fullName) => {
    setError('')
    const name = String(fullName || '').trim()
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: String(email || '').trim(),
      password,
      options: { data: { full_name: name } },
    })
    if (signUpError) {
      const message = authErrorKey(signUpError.message) || signUpError.message
      setError(message)
      return { error: message }
    }
    // When email confirmation is switched on, no session comes back yet.
    if (!data?.session) {
      return { error: '', needsConfirmation: true }
    }
    return { error: '' }
  }, [])

  const signOut = useCallback(async () => {
    setError('')
    await supabase.auth.signOut()
  }, [])

  /** Send the "set a new password" email. The link lands back on this app. */
  const resetPassword = useCallback(async (email) => {
    setError('')
    const address = String(email || '').trim()
    if (!address) return { error: 'auth.errEmail' }
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(address, {
      redirectTo: recoveryRedirect(),
    })
    if (resetError) {
      const message = authErrorKey(resetError.message) || resetError.message
      setError(message)
      return { error: message }
    }
    return { error: '' }
  }, [])

  /** Send the sign-up confirmation again, for an address that never got it. */
  const resendConfirmation = useCallback(async (email) => {
    setError('')
    const address = String(email || '').trim()
    if (!address) return { error: 'auth.errEmail' }
    const { error: resendError } = await supabase.auth.resend({ type: 'signup', email: address })
    if (resendError) {
      const message = authErrorKey(resendError.message) || resendError.message
      setError(message)
      return { error: message }
    }
    return { error: '' }
  }, [])

  /** Set a new password for whoever is signed in, recovery link or not. */
  const updatePassword = useCallback(async (password) => {
    setError('')
    const { error: updateError } = await supabase.auth.updateUser({ password })
    if (updateError) {
      const message = authErrorKey(updateError.message) || updateError.message
      setError(message)
      return { error: message }
    }
    return { error: '' }
  }, [])

  const finishRecovery = useCallback(() => {
    clearRecoveryHash()
    setRecovery(false)
  }, [])

  return {
    session,
    loading,
    error,
    setError,
    recovery,
    signIn,
    signUp,
    signOut,
    resetPassword,
    resendConfirmation,
    updatePassword,
    finishRecovery,
  }
}
