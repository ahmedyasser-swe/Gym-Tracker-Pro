import { supabase } from './supabase.js'
import { makeId } from '../utils/helpers.js'

// Everything the app reads from or writes to the account lives here. The rest
// of the app keeps working with the same nested shape it always used:
// days -> exercises -> sets.
//
// Reads and writes are plain single-table queries, stitched together here in
// the client. Embedded selects lean on PostgREST knowing the foreign keys, and
// when its schema cache is out of step every load fails at once. Three simple
// queries cannot fail that way.

const DAY_COLUMNS = 'id, user_id, name, description, status, is_rest, sort_order'
const EXERCISE_COLUMNS = 'id, user_id, day_id, name, description, completed, sort_order'
const SET_COLUMNS = 'id, user_id, exercise_id, set_index, weight, reps, notes'

const DAY_FIELDS = ['name', 'description', 'status', 'is_rest', 'sort_order']
const EXERCISE_FIELDS = ['day_id', 'name', 'description', 'completed', 'sort_order']
const SET_FIELDS = ['exercise_id', 'set_index', 'weight', 'reps', 'notes']

function sortByOrder(a, b) {
  return (a.sort_order ?? 0) - (b.sort_order ?? 0)
}

function groupBy(rows, key) {
  const grouped = new Map()
  for (const row of rows || []) {
    const id = row[key]
    if (!grouped.has(id)) grouped.set(id, [])
    grouped.get(id).push(row)
  }
  return grouped
}

/** Stitch three flat lists back into the days -> exercises -> sets shape. */
export function assembleProgram(dayRows, exerciseRows, setRows) {
  const exercisesByDay = groupBy(exerciseRows, 'day_id')
  const setsByExercise = groupBy(setRows, 'exercise_id')

  return (dayRows || [])
    .slice()
    .sort(sortByOrder)
    .map((day) => ({
      id: day.id,
      name: day.name || 'Day',
      description: day.description || '',
      status: day.status || 'not-started',
      isRest: day.is_rest === true,
      exercises: (exercisesByDay.get(day.id) || [])
        .slice()
        .sort(sortByOrder)
        .map((exercise) => ({
          id: exercise.id,
          name: exercise.name || 'Exercise',
          description: exercise.description || '',
          completed: exercise.completed === true,
          sets: (setsByExercise.get(exercise.id) || [])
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

function dayRow(day, index, userId) {
  return {
    id: day.id,
    user_id: userId,
    name: day.name || 'Day',
    description: day.description || '',
    status: day.status || 'not-started',
    is_rest: day.isRest === true,
    sort_order: index,
  }
}

function exerciseRow(exercise, dayId, index, userId) {
  return {
    id: exercise.id,
    user_id: userId,
    day_id: dayId,
    name: exercise.name || 'Exercise',
    description: exercise.description || '',
    completed: exercise.completed === true,
    sort_order: index,
  }
}

function setRow(set, exerciseId, index, userId) {
  return {
    id: set.id,
    user_id: userId,
    exercise_id: exerciseId,
    set_index: Number.isInteger(set.index) ? set.index : index,
    weight: set.weight ?? '',
    reps: set.reps ?? '',
    notes: set.notes ?? '',
  }
}

/** One row per record, parents first, with the foreign keys filled in. */
function flattenProgram(days, userId) {
  const dayRows = []
  const exerciseRows = []
  const setRows = []

  ;(days || []).forEach((day, dayIndex) => {
    dayRows.push(dayRow(day, dayIndex, userId))
    ;(day.exercises || []).forEach((exercise, exerciseIndex) => {
      exerciseRows.push(exerciseRow(exercise, day.id, exerciseIndex, userId))
      ;(exercise.sets || []).forEach((set, setIndex) => {
        setRows.push(setRow(set, exercise.id, setIndex, userId))
      })
    })
  })

  return { dayRows, exerciseRows, setRows }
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

async function insertRows(table, rows) {
  if (!rows || rows.length === 0) return null
  const { error } = await supabase.from(table).insert(rows)
  return error || null
}

async function deleteByIds(table, column, ids) {
  if (!ids || ids.length === 0) return null
  const { error } = await supabase.from(table).delete().in(column, ids)
  return error || null
}

/** Load the signed-in user's whole program, three queries, no embeds. */
export async function fetchProgram(userId) {
  if (!userId) throw new Error('Not signed in')

  const [dayResult, exerciseResult, setResult] = await Promise.all([
    supabase.from('days').select(DAY_COLUMNS).eq('user_id', userId).order('sort_order', { ascending: true }),
    supabase.from('exercises').select(EXERCISE_COLUMNS).eq('user_id', userId).order('sort_order', { ascending: true }),
    supabase.from('sets').select(SET_COLUMNS).eq('user_id', userId).order('set_index', { ascending: true }),
  ])

  const failure = dayResult.error || exerciseResult.error || setResult.error
  if (failure) throw new Error(failure.message)

  return assembleProgram(dayResult.data, exerciseResult.data, setResult.data)
}

/**
 * Save a change by sending only the rows that differ between the last known
 * saved program and the new one. Returns nothing; throws on the first failure.
 */
export async function syncProgram(previousDays, nextDays, userId) {
  if (!userId) return

  const previous = previousDays || []
  const next = nextDays || []
  const errors = []

  const previousDayById = new Map(previous.map((day) => [day.id, day]))
  const nextDayById = new Map(next.map((day) => [day.id, day]))

  // Days that are gone, with the rows that belonged to them.
  const removedDayIds = []
  const removedDayExerciseIds = []
  const removedDaySetIds = []
  previous.forEach((day) => {
    if (nextDayById.has(day.id)) return
    removedDayIds.push(day.id)
    ;(day.exercises || []).forEach((exercise) => {
      removedDayExerciseIds.push(exercise.id)
      ;(exercise.sets || []).forEach((set) => removedDaySetIds.push(set.id))
    })
  })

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
    const row = dayRow(day, dayIndex, userId)

    if (!previousDay) {
      dayInserts.push(row)
      ;(day.exercises || []).forEach((exercise, exerciseIndex) => {
        exerciseInserts.push(exerciseRow(exercise, day.id, exerciseIndex, userId))
        ;(exercise.sets || []).forEach((set, setIndex) => {
          setInserts.push(setRow(set, exercise.id, setIndex, userId))
        })
      })
      return
    }

    const dayPatch = changedFields(dayRow(previousDay, previous.indexOf(previousDay), userId), row, DAY_FIELDS)
    if (dayPatch) dayUpdates.push({ id: day.id, patch: dayPatch })

    const previousExercises = previousDay.exercises || []
    const nextExerciseIds = new Set((day.exercises || []).map((exercise) => exercise.id))
    previousExercises.forEach((exercise) => {
      if (nextExerciseIds.has(exercise.id)) return
      removedExerciseIds.push(exercise.id)
      ;(exercise.sets || []).forEach((set) => removedSetIds.push(set.id))
    })

    ;(day.exercises || []).forEach((exercise, exerciseIndex) => {
      const previousExercise = previousExercises.find((item) => item.id === exercise.id)
      const exerciseFields = exerciseRow(exercise, day.id, exerciseIndex, userId)

      if (!previousExercise) {
        exerciseInserts.push(exerciseFields)
        ;(exercise.sets || []).forEach((set, setIndex) => {
          setInserts.push(setRow(set, exercise.id, setIndex, userId))
        })
        return
      }

      const exercisePatch = changedFields(
        exerciseRow(previousExercise, previousDay.id, previousExercises.indexOf(previousExercise), userId),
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
        const setFields = setRow(set, exercise.id, setIndex, userId)

        if (!previousSet) {
          setInserts.push(setFields)
          return
        }

        const setPatch = changedFields(
          setRow(previousSet, exercise.id, previousSets.indexOf(previousSet), userId),
          setFields,
          SET_FIELDS
        )
        if (setPatch) setUpdates.push({ id: set.id, patch: setPatch })
      })
    })
  })

  // Children before parents, so this holds whether or not the database cascades.
  collectError(errors, await deleteByIds('sets', 'id', [...removedSetIds, ...removedDaySetIds]))
  collectError(errors, await deleteByIds('exercises', 'id', [...removedExerciseIds, ...removedDayExerciseIds]))
  collectError(errors, await deleteByIds('days', 'id', removedDayIds))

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

  // Parents before children.
  collectError(errors, await insertRows('days', dayInserts))
  collectError(errors, await insertRows('exercises', exerciseInserts))
  collectError(errors, await insertRows('sets', setInserts))

  if (errors.length > 0) throw new Error(errors[0])
}

/**
 * Throw away the account's rows and write the given program instead. Used by
 * import, reset, first-time seeding and the one-off upload of a program that
 * was saved on this device before accounts existed.
 */
export async function replaceProgram(days, userId) {
  if (!userId) throw new Error('Not signed in')

  const { dayRows, exerciseRows, setRows } = flattenProgram(days, userId)

  const failures = [
    await supabase.from('sets').delete().eq('user_id', userId),
    await supabase.from('exercises').delete().eq('user_id', userId),
    await supabase.from('days').delete().eq('user_id', userId),
  ]
  const failure = failures.find((result) => result && result.error)
  if (failure) throw new Error(failure.error.message)

  const insertError =
    (await insertRows('days', dayRows)) || (await insertRows('exercises', exerciseRows)) || (await insertRows('sets', setRows))
  if (insertError) throw new Error(insertError.message)

  return fetchProgram(userId)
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
