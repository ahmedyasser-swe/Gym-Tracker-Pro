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
      isRest: false,
      exercises: day.exercises.map((exercise) => ({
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

/** True once the person has written or applied a plan of their own. */
export function hasOwnPlan(days) {
  return (days || []).some((day) => (day.exercises || []).length > 0)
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

const PROMPT_KEY = 'iron-track:program-prompt'

export function programPromptSeen(userId) {
  try {
    return window.localStorage.getItem(`${PROMPT_KEY}:${userId}`) === 'seen'
  } catch {
    return false
  }
}

export function markProgramPromptSeen(userId) {
  try {
    window.localStorage.setItem(`${PROMPT_KEY}:${userId}`, 'seen')
  } catch {
    // a full disk should never stop the app
  }
}
