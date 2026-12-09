import { useCallback, useEffect, useRef, useState } from 'react'
import { defaultDays } from '../utils/helpers.js'
import { fetchProgram, replaceProgram, syncProgram, withFreshIds } from '../lib/workoutRepo.js'
import { useT } from '../i18n/index.jsx'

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

function pendingKey(userId) {
  return `iron-track:pending:${userId}`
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

function readPending(userId) {
  try {
    return window.localStorage.getItem(pendingKey(userId)) === '1'
  } catch {
    return false
  }
}

function writePending(userId, value) {
  try {
    if (value) window.localStorage.setItem(pendingKey(userId), '1')
    else window.localStorage.removeItem(pendingKey(userId))
  } catch {
    // a full disk should not break the app
  }
}

/**
 * Holds the signed-in user's program. Reads come from the account; writes are
 * sent as the difference between what was last saved and what the screen now
 * shows.
 *
 * Every change is written to the device first and marked pending, so closing
 * the app in a basement does not lose a logged set. The pending copy is pushed
 * to the account when the connection comes back - on the browser's online
 * event, and on the next load if the app was closed before that.
 */
export function useWorkoutProgram(session, onToast) {
  const { t } = useT()
  const userId = session?.user?.id || null
  const [days, setDaysState] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [justSaved, setJustSaved] = useState(false)
  const [pending, setPending] = useState(false)
  const savedRef = useRef([])
  const queueRef = useRef(Promise.resolve())
  const toastRef = useRef(onToast)
  toastRef.current = onToast
  const tRef = useRef(t)
  tRef.current = t

  /** Push whatever is on the device up to the account. Safe to call any time. */
  const flush = useCallback(
    (uid) => {
      const id = uid || userId
      if (!id) return
      const cached = readCache(id)
      if (!cached) return
      queueRef.current = queueRef.current.then(async () => {
        try {
          await syncProgram(savedRef.current, cached, id)
          savedRef.current = cached
          writePending(id, false)
          setPending(false)
          setError('')
          setJustSaved(true)
          window.setTimeout(() => setJustSaved(false), 1600)
        } catch (saveError) {
          setError(tRef.current('save.failed', { message: saveError.message }))
        }
      })
    },
    [userId]
  )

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
            toastRef.current?.(tRef.current('load.migrated'))
          } else {
            program = await replaceProgram(withFreshIds(defaultDays()), userId)
          }
        }

        if (cancelled) return
        savedRef.current = program
        writeCache(userId, program)

        // Something was typed while the app was closed: show it, then push it.
        const unsynced = readPending(userId) ? readCache(userId) : null
        if (unsynced) {
          setDaysState(unsynced)
          setPending(true)
        } else {
          setDaysState(program)
          setPending(false)
          writePending(userId, false)
        }
      } catch (loadError) {
        if (cancelled) return
        const cached = readCache(userId)
        if (cached) {
          savedRef.current = cached
          setDaysState(cached)
          setError(tRef.current('load.offline'))
        } else {
          setError(tRef.current('load.failed', { message: loadError.message }))
        }
        setPending(readPending(userId))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [userId])

  // The connection came back: push anything that is still waiting.
  useEffect(() => {
    if (!userId) return undefined
    const onOnline = () => {
      if (readPending(userId)) flush(userId)
    }
    window.addEventListener('online', onOnline)
    return () => window.removeEventListener('online', onOnline)
  }, [userId, flush])

  // A load that finished while a change was still pending gets pushed once the
  // session is ready.
  useEffect(() => {
    if (!userId || loading) return
    if (readPending(userId)) flush(userId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, loading])

  const setDays = useCallback(
    (nextDays) => {
      setDaysState(nextDays)
      if (!userId) return
      // On the device first, so the change survives the app being closed.
      writeCache(userId, nextDays)
      writePending(userId, true)
      setPending(true)
      queueRef.current = queueRef.current.then(async () => {
        try {
          await syncProgram(savedRef.current, nextDays, userId)
          savedRef.current = nextDays
          writePending(userId, false)
          setPending(false)
          setError('')
          setJustSaved(true)
          window.setTimeout(() => setJustSaved(false), 1600)
        } catch (saveError) {
          setError(tRef.current('save.failed', { message: saveError.message }))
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
      writePending(userId, false)
      setPending(false)
      setError('')
    },
    [userId]
  )

  return { days, setDays, replaceAll, loadLatest, loading, error, setError, justSaved, pending }
}
