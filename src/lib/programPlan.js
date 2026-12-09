import { makeId } from '../utils/helpers.js'
import { resolveDay } from '../data/programs.js'

/**
 * Turns a ready-made program into the same day -> exercise -> set shape the rest
 * of the app already stores, so a program is just a plan the person can then edit
 * like any other.
 *
 * The set count comes from the program. Weight and reps are left empty on
 * purpose: those are what the person logs in the gym, and pre-filling them would
 * make an empty plan look like a completed workout. The target reps and the rest
 * time go in the exercise description instead, where the plan screen shows them.
 */
export function buildProgramDays(program) {
  return program.days.map((rawDay) => {
    const day = resolveDay(rawDay)
    return {
      id: makeId('day'),
      name: day.title,
      description: `${program.name} · ${day.focus}`,
      status: 'not-started',
      isRest: rawDay.rest === true,
      exercises: (rawDay.rest === true ? [] : day.exercises).map((exercise) => ({
        id: makeId('exercise'),
        name: exercise.name,
        description: `${exercise.sets} x ${exercise.reps} reps · rest ${exercise.rest}`,
        completed: false,
        sets: Array.from({ length: exercise.sets }, (_, index) => ({
          id: makeId('set'),
          index,
          weight: '',
          reps: '',
          notes: '',
        })),
      })),
    }
  })
}

/** How many exercises and sets a plan already holds, for the replace warning. */
export function planSize(days) {
  const list = days || []
  const exercises = list.reduce((sum, day) => sum + (day.exercises || []).length, 0)
  const sets = list.reduce(
    (sum, day) => sum + (day.exercises || []).reduce((daySum, ex) => daySum + (ex.sets || []).length, 0),
    0
  )
  return { days: list.length, exercises, sets }
}

/**
 * Adds the split's rest days to a plan that was applied before the splits had
 * them. The training days are reused exactly as they are, ids included, so every
 * logged set stays where it is; the rest days are new empty days inserted at the
 * positions the split puts them. Returns null when there is nothing to do, which
 * is also what a plan that already has its rest day returns.
 */
export function withProgramRestDays(days, program) {
  if (!program || !Array.isArray(days) || days.length === 0) return null
  if (days.some((day) => day.isRest)) return null

  const out = []
  let taken = 0
  for (const rawDay of program.days) {
    if (rawDay.rest === true) {
      out.push({
        id: makeId('day'),
        name: 'Rest',
        description: `${program.name} · ${rawDay.focus}`,
        status: 'not-started',
        isRest: true,
        exercises: [],
      })
      continue
    }
    const day = days[taken]
    taken += 1
    // The training days have to line up with the split before anything is
    // inserted; a plan that has drifted is left alone rather than reshaped.
    if (!day || day.isRest) return null
    if (String(day.name || '').trim().toLowerCase() !== rawDay.title.trim().toLowerCase()) return null
    out.push(day)
  }
  if (taken !== days.length) return null
  return out
}

// The top-up happens once per account. Without this a person who deliberately
// deletes the rest day would get it back on every load.
const REST_MIGRATED_KEY = 'iron-track:rest-day-added'

export function readRestMigration(userId) {
  try {
    return window.localStorage.getItem(`${REST_MIGRATED_KEY}:${userId}`) === '1'
  } catch {
    return false
  }
}

export function markRestMigration(userId) {
  try {
    window.localStorage.setItem(`${REST_MIGRATED_KEY}:${userId}`, '1')
  } catch {
    // a full disk should never stop the app
  }
}

// Which ready-made program the person is following, remembered on the device.
// It is only ever used to say "you are following X" and to offer to leave it,
// so a stale value is harmless: matchesProgram below checks it against the plan
// that is actually there before anything is claimed.
const APPLIED_KEY = 'iron-track:applied-program'

export function readAppliedProgramId(userId) {
  try {
    return window.localStorage.getItem(`${APPLIED_KEY}:${userId}`) || null
  } catch {
    return null
  }
}

export function saveAppliedProgramId(userId, programId) {
  try {
    window.localStorage.setItem(`${APPLIED_KEY}:${userId}`, programId)
  } catch {
    // a full disk should never stop the app
  }
}

export function clearAppliedProgramId(userId) {
  try {
    window.localStorage.removeItem(`${APPLIED_KEY}:${userId}`)
  } catch {
    // nothing to clear
  }
}

/**
 * Does the plan on screen still look like this program? Day names in order and
 * the total number of exercises have to line up. The person can rename, retarget
 * and log whatever they like inside those days and it still counts as following
 * the program; replace it with something else and the claim stops.
 */
export function matchesProgram(days, program) {
  if (!program || !Array.isArray(days)) return false
  // Rest days are the split's own recovery, not something the person logs, so
  // they are left out of the comparison. A plan applied before the splits
  // carried a rest day still counts as following that split.
  const training = (list) => list.filter((day) => !day.isRest && day.rest !== true)
  const planned = training(program.days)
  const current = training(days)
  if (current.length !== planned.length) return false
  const names = planned.map((day) => day.title.trim().toLowerCase())
  const currentNames = current.map((day) => String(day.name || '').trim().toLowerCase())
  if (names.some((name, index) => name !== currentNames[index])) return false
  const plannedExercises = planned.reduce((sum, day) => sum + day.exercises.length, 0)
  return planSize(current).exercises === plannedExercises
}
