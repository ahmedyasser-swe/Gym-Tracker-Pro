import { useCallback, useEffect, useState } from 'react'
import { supabase, supabaseConfigured } from '../lib/supabase.js'

function friendlyAuthError(message) {
  const text = String(message || '')
  if (/invalid login credentials/i.test(text)) return 'That email and password do not match an account.'
  if (/email not confirmed/i.test(text)) return 'Confirm your email first - check your inbox for the link.'
  if (/user already registered/i.test(text)) return 'An account with that email already exists. Sign in instead.'
  if (/password should be at least/i.test(text)) return 'Use a password of at least 6 characters.'
  if (/unable to validate email/i.test(text)) return 'That email address does not look valid.'
  if (/rate limit|too many/i.test(text)) return 'Too many attempts just now. Wait a minute and try again.'
  return text || 'Something went wrong. Try again.'
}

/**
 * Session state for the whole app: who is signed in, and the three auth calls.
 */
export function useAuth() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(supabaseConfigured)
  const [error, setError] = useState('')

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

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null)
      setLoading(false)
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
      const message = friendlyAuthError(signInError.message)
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
      const message = friendlyAuthError(signUpError.message)
      setError(message)
      return { error: message }
    }
    // When email confirmation is switched on, no session comes back yet.
    if (!data?.session) {
      return { error: '', needsConfirmation: true }
    }
    return { error: '' }
  }, [])

  /**
   * Writes a key into the account's own profile (user_metadata), so the value
   * travels with the account rather than the device.
   */
  const updateProfile = useCallback(async (patch) => {
    // Spread the metadata that is already there, so writing one key can never
    // drop another (the name from sign-up lives in the same object).
    const existing = session?.user?.user_metadata || {}
    const { error: updateError } = await supabase.auth.updateUser({ data: { ...existing, ...patch } })
    return { error: updateError ? updateError.message : '' }
  }, [session])

  const signOut = useCallback(async () => {
    setError('')
    await supabase.auth.signOut()
  }, [])

  return { session, loading, error, setError, signIn, signUp, signOut, updateProfile }
}
