import { useCallback, useEffect, useRef, useState } from 'react'
import { defaultDays } from '../utils/helpers.js'
import { fetchProgram, replaceProgram, syncProgram, withFreshIds } from '../lib/workoutRepo.js'

const LOCAL_DAYS_KEY = 'iron-track:days'

function readLocalProgram() {
  try {
    const raw = window.localStorage.getItem(LOCAL_DAYS_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null
  } catch {
    return null
  }
}

function clearLocalProgram() {
  try {
    window.localStorage.removeItem(LOCAL_DAYS_KEY)
  } catch {
    // nothing to clear
  }
}

function cacheKey(userId) {
  return `iron-track:cache:${userId}`
}

function readCache(userId) {
  try {
    const raw = window.localStorage.getItem(cacheKey(userId))
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null
  } catch {
    return null
  }
}

function writeCache(userId, days) {
  try {
    window.localStorage.setItem(cacheKey(userId), JSON.stringify(days))
  } catch {
    // a full disk should not break the app
  }
}

/**
 * Holds the signed-in user's program. Reads come from the account; writes are
 * sent as the difference between what was last saved and what the screen now
 * shows. A copy is kept on the device so an offline load still shows something.
 */
export function useWorkoutProgram(session, onToast) {
  const userId = session?.user?.id || null
  const [days, setDaysState] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [justSaved, setJustSaved] = useState(false)
  const savedRef = useRef([])
  const queueRef = useRef(Promise.resolve())
  const toastRef = useRef(onToast)
  toastRef.current = onToast

  useEffect(() => {
    if (!userId) return undefined
    let cancelled = false
    setLoading(true)
    setError('')

    ;(async () => {
      try {
        let program = await fetchProgram(userId)

        if (program.length === 0) {
          const local = readLocalProgram()
          if (local) {
            program = await replaceProgram(withFreshIds(local), userId)
            clearLocalProgram()
            toastRef.current?.('Your saved workout was uploaded to your account')
          } else {
            program = await replaceProgram(withFreshIds(defaultDays()), userId)
          }
        }

        if (cancelled) return
        savedRef.current = program
        setDaysState(program)
        writeCache(userId, program)
      } catch (loadError) {
        if (cancelled) return
        const cached = readCache(userId)
        if (cached) {
          savedRef.current = cached
          setDaysState(cached)
          setError('Could not reach your account, so this is the copy saved on this device. Changes will not save until you are back online.')
        } else {
          setError(`Could not load your workout. ${loadError.message}`)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [userId])

  const setDays = useCallback(
    (nextDays) => {
      setDaysState(nextDays)
      if (!userId) return
      queueRef.current = queueRef.current.then(async () => {
        try {
          await syncProgram(savedRef.current, nextDays, userId)
          savedRef.current = nextDays
          writeCache(userId, nextDays)
          setError('')
          setJustSaved(true)
          window.setTimeout(() => setJustSaved(false), 1600)
        } catch (saveError) {
          setError(`Could not save that change to your account: ${saveError.message}. It will be retried on your next change.`)
        }
      })
    },
    [userId]
  )

  /** Read the account fresh, for export. Returns null when it cannot be reached. */
  const loadLatest = useCallback(async () => {
    if (!userId) return null
    try {
      return await fetchProgram(userId)
    } catch {
      return null
    }
  }, [userId])

  /** Import and reset: replace everything in the account with this program. */
  const replaceAll = useCallback(
    async (nextDays) => {
      if (!userId) return
      const saved = await replaceProgram(withFreshIds(nextDays), userId)
      savedRef.current = saved
      setDaysState(saved)
      writeCache(userId, saved)
      setError('')
    },
    [userId]
  )

  return { days, setDays, replaceAll, loadLatest, loading, error, setError, justSaved }
}
