import { supabase } from './supabase.js'
import { makeId } from '../utils/helpers.js'

// Everything the app reads from or writes to the account lives here. The rest
// of the app keeps working with the same nested shape it always used:
// days -> exercises -> sets.

const PROGRAM_SELECT = [
  'id, name, description, status, is_rest, sort_order',
  'exercises ( id, name, description, completed, sort_order, sets ( id, set_index, weight, reps, notes ) )',
].join(', ')

const DAY_FIELDS = ['name', 'description', 'status', 'is_rest', 'sort_order']
const EXERCISE_FIELDS = ['day_id', 'name', 'description', 'completed', 'sort_order']
const SET_FIELDS = ['exercise_id', 'set_index', 'weight', 'reps', 'notes']

function sortByOrder(a, b) {
  return (a.sort_order ?? 0) - (b.sort_order ?? 0)
}

function toProgram(rows) {
  return (rows || [])
    .slice()
    .sort(sortByOrder)
    .map((day) => ({
      id: day.id,
      name: day.name || 'Day',
      description: day.description || '',
      status: day.status || 'not-started',
      isRest: day.is_rest === true,
      exercises: (day.exercises || [])
        .slice()
        .sort(sortByOrder)
        .map((exercise) => ({
          id: exercise.id,
          name: exercise.name || 'Exercise',
          description: exercise.description || '',
          completed: exercise.completed === true,
          sets: (exercise.sets || [])
            .slice()
            .sort((a, b) => (a.set_index ?? 0) - (b.set_index ?? 0))
            .map((set) => ({
              id: set.id,
              index: set.set_index ?? 0,
              weight: set.weight ?? '',
              reps: set.reps ?? '',
              notes: set.notes ?? '',
            })),
        })),
    }))
}

function dayRow(day, index) {
  return {
    id: day.id,
    name: day.name || 'Day',
    description: day.description || '',
    status: day.status || 'not-started',
    is_rest: day.isRest === true,
    sort_order: index,
  }
}

function exerciseRow(exercise, dayId, index) {
  return {
    id: exercise.id,
    day_id: dayId,
    name: exercise.name || 'Exercise',
    description: exercise.description || '',
    completed: exercise.completed === true,
    sort_order: index,
  }
}

function setRow(set, exerciseId, index) {
  return {
    id: set.id,
    exercise_id: exerciseId,
    set_index: Number.isInteger(set.index) ? set.index : index,
    weight: set.weight ?? '',
    reps: set.reps ?? '',
    notes: set.notes ?? '',
  }
}

// Nested rows for an insert: the parent foreign key is filled in by the
// relationship, so it is left out here.
function nestedSets(sets) {
  return (sets || []).map((set, index) => {
    const row = setRow(set, undefined, index)
    delete row.exercise_id
    return row
  })
}

function nestedExercises(exercises) {
  return (exercises || []).map((exercise, index) => {
    const row = exerciseRow(exercise, undefined, index)
    delete row.day_id
    row.sets = nestedSets(exercise.sets)
    return row
  })
}

function changedFields(previous, next, fields) {
  const patch = {}
  let changed = false
  for (const field of fields) {
    if (previous[field] !== next[field]) {
      patch[field] = next[field]
      changed = true
    }
  }
  return changed ? patch : null
}

function collectError(errors, result) {
  if (result && result.error) errors.push(result.error.message)
}

/** Load the signed-in user's whole program. */
export async function fetchProgram() {
  const { data, error } = await supabase
    .from('days')
    .select(PROGRAM_SELECT)
    .order('sort_order', { ascending: true })
  if (error) throw new Error(error.message)
  return toProgram(data)
}

/**
 * Save a change by sending only the rows that differ between the last known
 * saved program and the new one. Returns nothing; throws on the first failure.
 */
export async function syncProgram(previousDays, nextDays) {
  const previous = previousDays || []
  const next = nextDays || []
  const errors = []

  const previousDayById = new Map(previous.map((day) => [day.id, day]))
  const nextDayById = new Map(next.map((day) => [day.id, day]))

  // Days that are gone. Their exercises and sets cascade with them.
  const removedDayIds = previous.filter((day) => !nextDayById.has(day.id)).map((day) => day.id)
  if (removedDayIds.length > 0) {
    collectError(errors, await supabase.from('days').delete().in('id', removedDayIds))
  }

  const dayInserts = []
  const dayUpdates = []
  const exerciseInserts = []
  const exerciseUpdates = []
  const setInserts = []
  const setUpdates = []
  const removedExerciseIds = []
  const removedSetIds = []

  next.forEach((day, dayIndex) => {
    const previousDay = previousDayById.get(day.id)
    const row = dayRow(day, dayIndex)

    if (!previousDay) {
      dayInserts.push({ ...row, exercises: nestedExercises(day.exercises) })
      return
    }

    const dayPatch = changedFields(dayRow(previousDay, previous.indexOf(previousDay)), row, DAY_FIELDS)
    if (dayPatch) dayUpdates.push({ id: day.id, patch: dayPatch })

    const previousExercises = previousDay.exercises || []
    const nextExerciseIds = new Set((day.exercises || []).map((exercise) => exercise.id))
    previousExercises.forEach((exercise) => {
      if (!nextExerciseIds.has(exercise.id)) removedExerciseIds.push(exercise.id)
    })

    ;(day.exercises || []).forEach((exercise, exerciseIndex) => {
      const previousExercise = previousExercises.find((item) => item.id === exercise.id)
      const exerciseFields = exerciseRow(exercise, day.id, exerciseIndex)

      if (!previousExercise) {
        exerciseInserts.push({ ...exerciseFields, sets: nestedSets(exercise.sets) })
        return
      }

      const exercisePatch = changedFields(
        exerciseRow(previousExercise, previousDay.id, previousExercises.indexOf(previousExercise)),
        exerciseFields,
        EXERCISE_FIELDS
      )
      if (exercisePatch) exerciseUpdates.push({ id: exercise.id, patch: exercisePatch })

      const previousSets = previousExercise.sets || []
      const nextSetIds = new Set((exercise.sets || []).map((set) => set.id))
      previousSets.forEach((set) => {
        if (!nextSetIds.has(set.id)) removedSetIds.push(set.id)
      })

      ;(exercise.sets || []).forEach((set, setIndex) => {
        const previousSet = previousSets.find((item) => item.id === set.id)
        const setFields = setRow(set, exercise.id, setIndex)

        if (!previousSet) {
          setInserts.push(setFields)
          return
        }

        const setPatch = changedFields(setRow(previousSet, exercise.id, previousSets.indexOf(previousSet)), setFields, SET_FIELDS)
        if (setPatch) setUpdates.push({ id: set.id, patch: setPatch })
      })
    })
  })

  if (removedSetIds.length > 0) {
    collectError(errors, await supabase.from('sets').delete().in('id', removedSetIds))
  }
  if (removedExerciseIds.length > 0) {
    collectError(errors, await supabase.from('exercises').delete().in('id', removedExerciseIds))
  }

  if (dayUpdates.length > 0) {
    await Promise.all(
      dayUpdates.map((item) => supabase.from('days').update(item.patch).eq('id', item.id).then((result) => collectError(errors, result)))
    )
  }
  if (exerciseUpdates.length > 0) {
    await Promise.all(
      exerciseUpdates.map((item) =>
        supabase.from('exercises').update(item.patch).eq('id', item.id).then((result) => collectError(errors, result))
      )
    )
  }
  if (setUpdates.length > 0) {
    await Promise.all(
      setUpdates.map((item) => supabase.from('sets').update(item.patch).eq('id', item.id).then((result) => collectError(errors, result)))
    )
  }

  if (dayInserts.length > 0) {
    collectError(errors, await supabase.from('days').insert(dayInserts))
  }
  if (exerciseInserts.length > 0) {
    collectError(errors, await supabase.from('exercises').insert(exerciseInserts))
  }
  if (setInserts.length > 0) {
    collectError(errors, await supabase.from('sets').insert(setInserts))
  }

  if (errors.length > 0) throw new Error(errors[0])
}

/**
 * Throw away the account's rows and write the given program instead. Used by
 * import, reset, first-time seeding and the one-off upload of a program that
 * was saved on this device before accounts existed.
 */
export async function replaceProgram(days, userId) {
  const { error: deleteError } = await supabase.from('days').delete().eq('user_id', userId)
  if (deleteError) throw new Error(deleteError.message)

  const rows = (days || []).map((day, index) => ({
    ...dayRow(day, index),
    exercises: nestedExercises(day.exercises),
  }))
  if (rows.length === 0) return []

  const { data, error } = await supabase.from('days').insert(rows).select(PROGRAM_SELECT)
  if (error) throw new Error(error.message)
  return toProgram(data)
}

/** Give every record a fresh database id, for imported or legacy programs. */
export function withFreshIds(days) {
  return (days || []).map((day) => ({
    ...day,
    id: makeId('day'),
    exercises: (day.exercises || []).map((exercise) => ({
      ...exercise,
      id: makeId('exercise'),
      sets: (exercise.sets || []).map((set) => ({ ...set, id: makeId('set') })),
    })),
  }))
}
