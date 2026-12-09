// Offline storage for the exercise animations.
//
// The 42 animated WebP files are served from the dataset's own host
// (laurentwu.github.io, see data/exerciseMedia.js) and are stored in their own
// Cache Storage bucket, separate from the app shell. That host allows cross
// origin reads, so every file is fetched with a CORS request: the response is
// readable, which means the app can measure what is stored and the browser does
// not pad the entries against the quota the way it does for opaque responses.
//
// The same bucket name is used by public/sw.js, which serves a stored animation
// cache-first and keeps the bucket when it clears an old app shell.
import { EXERCISE_MEDIA, exerciseMediaUrl } from '../data/exerciseMedia.js'

export const MEDIA_CACHE = 'iron-track-media-v1'
export const ANIMATION_URLS = Object.keys(EXERCISE_MEDIA).map((id) => exerciseMediaUrl(id))

const CONCURRENCY = 4

export function canStoreAnimations() {
  return typeof window !== 'undefined' && 'caches' in window && typeof fetch === 'function'
}

async function openMediaCache() {
  return caches.open(MEDIA_CACHE)
}

function bytesOf(response) {
  if (!response) return 0
  const declared = Number(response.headers.get('content-length'))
  return Number.isFinite(declared) && declared > 0 ? declared : 0
}

/**
 * Store one animation if it is not stored yet. Called when a details sheet
 * opens, so a movement is on the device the first time it is looked at. Never
 * throws: if the device is offline the image tag still gets its own chance.
 */
export async function warmAnimation(url) {
  if (!url || !canStoreAnimations()) return false
  try {
    const cache = await openMediaCache()
    if (await cache.match(url, { ignoreVary: true })) return true
    const response = await fetch(url, { mode: 'cors', credentials: 'omit' })
    if (!response.ok || (response.type !== 'cors' && response.type !== 'basic')) return false
    await cache.put(url, response.clone())
    return true
  } catch {
    return false
  }
}

/** What is on the device right now: how many files and how many bytes. */
export async function storedAnimations() {
  const total = ANIMATION_URLS.length
  if (!canStoreAnimations()) return { ready: true, count: 0, bytes: 0, total, supported: false }
  try {
    const cache = await openMediaCache()
    let count = 0
    let bytes = 0
    for (const url of ANIMATION_URLS) {
      const response = await cache.match(url, { ignoreVary: true })
      if (!response) continue
      count += 1
      bytes += bytesOf(response)
    }
    return { ready: true, count, bytes, total, supported: true }
  } catch {
    return { ready: true, count: 0, bytes: 0, total, supported: false }
  }
}

export async function clearAnimations() {
  if (!canStoreAnimations()) return false
  try {
    return await caches.delete(MEDIA_CACHE)
  } catch {
    return false
  }
}

// One download at a time, held outside the component so that leaving Settings
// while it runs does not stop it. Settings subscribes to the same state.
let state = { status: 'idle', done: 0, total: ANIMATION_URLS.length, bytes: 0, error: '' }
const listeners = new Set()

function emit() {
  for (const listener of listeners) listener(state)
}

export function animationState() {
  return state
}

export function subscribeAnimations(listener) {
  listeners.add(listener)
  listener(state)
  return () => listeners.delete(listener)
}

/**
 * Fetch and store every animation, four at a time, reporting progress after
 * each file. Every fetch is awaited and the loop yields between files, so the
 * page stays responsive while it runs.
 */
export async function downloadAllAnimations() {
  if (state.status === 'running' || !canStoreAnimations()) return state
  state = { status: 'running', done: 0, total: ANIMATION_URLS.length, bytes: 0, error: '' }
  emit()

  const queue = ANIMATION_URLS.slice()
  let done = 0
  let bytes = 0

  const worker = async () => {
    while (queue.length > 0) {
      const url = queue.shift()
      const cache = await openMediaCache()
      let stored = await cache.match(url, { ignoreVary: true })
      if (!stored) {
        const response = await fetch(url, { mode: 'cors', credentials: 'omit' })
        if (!response.ok || (response.type !== 'cors' && response.type !== 'basic')) {
          throw new Error(`HTTP ${response.status}`)
        }
        stored = response.clone()
        await cache.put(url, response)
      }
      bytes += bytesOf(stored)
      done += 1
      state = { ...state, done, bytes }
      emit()
      // Give the browser a turn to paint and handle input between files.
      await new Promise((resolve) => setTimeout(resolve, 0))
    }
  }

  try {
    await Promise.all(Array.from({ length: CONCURRENCY }, worker))
    state = { ...state, status: 'done' }
  } catch (err) {
    state = { ...state, status: 'error', error: err && err.message ? err.message : 'network error' }
  }
  emit()
  return state
}
