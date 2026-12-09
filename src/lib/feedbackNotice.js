// Ahmed's one-off note asking people how the app is working for them.
//
// It goes to every signed-in account. FEEDBACK_NOTICE_USER_IDS is the gate: a
// non-empty list limits the note to those accounts, and an empty list (what we
// ship now) means everyone. Bump FEEDBACK_NOTICE_VERSION when the wording
// changes and people should be asked again.
export const FEEDBACK_NOTICE_VERSION = 'v2'
export const FEEDBACK_NOTICE_USER_IDS = []

export function shouldShowFeedbackNotice(userId) {
  if (!userId) return false
  if (FEEDBACK_NOTICE_USER_IDS.length === 0) return true
  return FEEDBACK_NOTICE_USER_IDS.includes(userId)
}

// How many sets a person has actually filled in. A set row exists from the
// start with empty weight and reps, so only a set with either of them counts as
// logged work.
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

// "A few sets" is three. Someone who asked to be left alone until they have
// really used the app is asked again only once they have logged three more sets
// than they had when they deferred, and never before three.
const FEW_SETS = 3

export function isFeedbackNoticeDue(state, days) {
  if (typeof state !== 'string' || !state.startsWith('deferred')) return true
  const baseline = Number(state.split(':')[1]) || 0
  return loggedSetCount(days) >= Math.max(baseline + FEW_SETS, FEW_SETS)
}
