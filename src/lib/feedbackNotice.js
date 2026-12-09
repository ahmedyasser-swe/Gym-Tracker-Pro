// Ahmed's one-off note asking people how the app is working for them.
//
// Nothing is asked until the app has really been used. "Use" is counted as
// actions inside the app: moving to another section, and changing the workout
// itself (logging a set, adding an exercise or a day, saving a split). A page
// load on its own never counts.
//
// The count and what happened to the note are remembered per account on the
// device. Only the answer itself is recorded in the account, so a second phone
// or cleared site data cannot bring the note back once it has been sent.
export const FEEDBACK_NOTICE_VERSION = 'v3'

// Only a feedback row created after this moment counts as an answer. It is the
// deploy time of the build that introduced the "ask after real use" rules, so
// answers given before it do not exempt anyone, and the owner account is asked
// like every other. Change this one value to move the line.
export const FEEDBACK_ANSWER_CUTOFF = '2026-12-09T18:10:00Z'

// First appearance after this many actions inside the app.
export const FEEDBACK_PROMPT_ACTIONS = 15
// "لسه بجرّبه" is a real snooze: it comes back after this many more actions.
export const FEEDBACK_DEFER_ACTIONS = 10

// No allowlist and no owner exemption: every signed-in account is treated the
// same way.
export function shouldShowFeedbackNotice(userId) {
  return Boolean(userId)
}

function usageKey(userId) {
  return `iron-track:usage:${FEEDBACK_NOTICE_VERSION}:${userId}`
}

/** How many meaningful actions this account has taken on this device. */
export function readActionCount(userId) {
  if (!userId) return 0
  try {
    const raw = Number(window.localStorage.getItem(usageKey(userId)))
    return Number.isFinite(raw) && raw > 0 ? raw : 0
  } catch {
    return 0
  }
}

/** Add to the count and return the new total. */
export function recordActions(userId, by = 1) {
  if (!userId) return 0
  const total = readActionCount(userId) + by
  try {
    window.localStorage.setItem(usageKey(userId), String(total))
  } catch {
    // a full disk should not break the app
  }
  return total
}

/** True once this device has stored a count for the account. */
export function hasActionCount(userId) {
  if (!userId) return false
  try {
    return window.localStorage.getItem(usageKey(userId)) !== null
  } catch {
    return false
  }
}

/**
 * The one-time seed for someone who was already using the app before the count
 * existed. It is written only when nothing is stored yet, so afterwards the
 * counter behaves exactly like a fresh one.
 */
export function seedActionCount(userId, value) {
  if (!userId) return 0
  if (hasActionCount(userId)) return readActionCount(userId)
  const total = Math.max(0, Math.floor(Number(value) || 0))
  try {
    window.localStorage.setItem(usageKey(userId), String(total))
  } catch {
    // a full disk should not break the app
  }
  return total
}

// A set only counts as logged work when it has a weight or reps filled in, the
// same rule the app has always used for "this person actually trained".
export function loggedSetCount(days) {
  let count = 0
  for (const day of days || []) {
    for (const exercise of day.exercises || []) {
      for (const set of exercise.sets || []) {
        const weight = String(set.weight ?? '').trim()
        const reps = String(set.reps ?? '').trim()
        if (weight || reps) count += 1
      }
    }
  }
  return count
}

/** How many actions are needed before the note may appear again. */
export function actionsNeeded(state) {
  if (typeof state === 'string' && state.startsWith('deferred')) {
    const baseline = Number(state.split(':')[1]) || 0
    return baseline + FEEDBACK_DEFER_ACTIONS
  }
  return FEEDBACK_PROMPT_ACTIONS
}
