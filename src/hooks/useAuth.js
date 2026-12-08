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
  return text ? '' : 'auth.genericError'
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
