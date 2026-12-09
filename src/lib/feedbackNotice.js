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
export const FEEDBACK_NOTICE_VERSION = 'v2'
export const FEEDBACK_NOTICE_USER_IDS = []

// First appearance after this many actions inside the app.
export const FEEDBACK_PROMPT_ACTIONS = 15
// "لسه بجرّبه" is a real snooze: it comes back after this many more actions.
export const FEEDBACK_DEFER_ACTIONS = 10

export function shouldShowFeedbackNotice(userId) {
  if (!userId) return false
  if (FEEDBACK_NOTICE_USER_IDS.length === 0) return true
  return FEEDBACK_NOTICE_USER_IDS.includes(userId)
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

/** How many actions are needed before the note may appear again. */
export function actionsNeeded(state) {
  if (typeof state === 'string' && state.startsWith('deferred')) {
    const baseline = Number(state.split(':')[1]) || 0
    return baseline + FEEDBACK_DEFER_ACTIONS
  }
  return FEEDBACK_PROMPT_ACTIONS
}
