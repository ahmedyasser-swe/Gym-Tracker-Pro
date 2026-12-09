import { EXERCISE_AR } from './exerciseCopy.ar.js'

// The exercise sheet and the program rows read the catalogue through this, so
// the Arabic name, muscle line, equipment word, steps and cue come from
// exerciseCopy.ar.js while English keeps programs.js exactly as it is.
export function exerciseCopy(exercise, lang) {
  if (!exercise) return exercise
  const arabic = lang === 'ar' ? EXERCISE_AR[exercise.id] : null
  return arabic ? { ...exercise, ...arabic } : exercise
}
