// Ids are UUIDs now that records live in the database. The prefix argument is
// kept so existing call sites do not have to change; it no longer appears in
// the id itself.
export function makeId(_prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = (Math.random() * 16) | 0
    const value = char === 'x' ? random : (random & 0x3) | 0x8
    return value.toString(16)
  })
}

// The first name the person typed at sign-up, taken as the first word of the
// name they gave us. Falls back to the start of their email if there is no name.
export function firstNameFromSession(session) {
  const metadata = session?.user?.user_metadata || {}
  const typed = typeof metadata.full_name === 'string' ? metadata.full_name.trim() : ''
  const email = typeof session?.user?.email === 'string' ? session.user.email : ''
  const source = typed || email.split('@')[0]
  const first = source.trim().split(/\s+/)[0] || ''
  return first
}

export function defaultDays() {
  return Array.from({ length: 7 }, (_, i) => ({
    id: makeId('day'),
    name: `Day ${i + 1}`,
    description: '',
    status: 'not-started', // not-started | in-progress | completed
    isRest: false,
    exercises: []
  }))
}

export function newExercise(name = '') {
  return {
    id: makeId('exercise'),
    name,
    description: '',
    completed: false,
    sets: []
  }
}

export function newSet(index) {
  return {
    id: makeId('set'),
    index,
    weight: '',
    reps: '',
    notes: ''
  }
}

// A day's status comes from its exercises, not from the stored `status` field.
// A day marked as rest has its own status: it is not unfinished and it is not
// scored against the training days.
export function dayStatus(day) {
  if (day.isRest) return 'rest'
  const exercises = day.exercises || []
  const done = exercises.filter((ex) => ex.completed).length
  if (done === 0) return 'not-started'
  return done === exercises.length ? 'completed' : 'in-progress'
}

// A plan row keeps its dose in one line of text ("3 x 8-12 reps · rest 90 sec")
// because that is how a program writes it. The how-to sheet wants the three
// numbers on their own, so they are read back out of that line.
export function readDose(exercise) {
  const sets = Array.isArray(exercise?.sets) ? exercise.sets.length : Number(exercise?.sets) || 0
  const match = /(\d+)\s*x\s*([^\u00b7]+?)\s*reps\s*\u00b7\s*rest\s*(.+)$/i.exec(String(exercise?.description || ''))
  return {
    sets,
    reps: match ? match[2].trim() : '',
    rest: match ? match[3].trim() : '',
  }
}

export function dayStats(day) {
  const exercises = day.exercises || []
  const totalExercises = exercises.length
  const totalSets = exercises.reduce((sum, ex) => sum + (ex.sets?.length || 0), 0)
  const completedExercises = exercises.filter((ex) => ex.completed).length
  const completion = totalExercises === 0 ? 0 : Math.round((completedExercises / totalExercises) * 100)
  return { totalExercises, totalSets, completedExercises, completion }
}

export function globalStats(days) {
  const totalDays = days.length
  const trainingDays = days.filter((day) => !day.isRest)
  let totalExercises = 0
  let totalSets = 0
  let totalWeightEntries = 0
  let completedDays = 0

  trainingDays.forEach((day) => {
    const s = dayStats(day)
    totalExercises += s.totalExercises
    totalSets += s.totalSets
    if (dayStatus(day) === 'completed') completedDays += 1
    day.exercises?.forEach((ex) => {
      ex.sets?.forEach((set) => {
        if (set.weight !== '' && set.weight !== null && !Number.isNaN(Number(set.weight))) {
          totalWeightEntries += 1
        }
      })
    })
  })

  // Rest days are not training days, so they never count as an unfinished day.
  const workoutCompletion = trainingDays.length === 0 ? 0 : Math.round((completedDays / trainingDays.length) * 100)

  return {
    totalDays,
    trainingDays: trainingDays.length,
    restDays: totalDays - trainingDays.length,
    totalExercises,
    totalSets,
    totalWeightEntries,
    completedDays,
    workoutCompletion,
  }
}

const DAY_STATUSES = ['not-started', 'in-progress', 'completed']

function asText(value, fallback = '') {
  if (typeof value === 'string') return value
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return fallback
}

function takeId(candidate, prefix, used) {
  const id = typeof candidate === 'string' && candidate.trim() ? candidate : makeId(prefix)
  if (used.has(id)) {
    const fresh = makeId(prefix)
    used.add(fresh)
    return fresh
  }
  used.add(id)
  return id
}

function isRecord(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

/**
 * Validates an imported backup and fills in anything a slightly older or hand-edited
 * file is missing (day status, exercise sets/description/completed, set fields), so a
 * recoverable file imports cleanly instead of crashing a render later.
 *
 * Returns { ok: true, days, repairs } or { ok: false, error } when the file cannot be
 * turned into a usable program at all.
 */
export function normaliseWorkoutData(raw) {
  if (!isRecord(raw)) {
    return { ok: false, error: 'that file is not a workout backup - expected a JSON object with a "days" list.' }
  }
  if (!Array.isArray(raw.days)) {
    return { ok: false, error: 'that file has no "days" list, so there is no workout to import.' }
  }
  if (raw.days.length === 0) {
    return { ok: false, error: 'that file\u2019s "days" list is empty, so there is nothing to import.' }
  }

  const dayIds = new Set()
  const repairs = []
  const days = []

  for (let dayIndex = 0; dayIndex < raw.days.length; dayIndex += 1) {
    const rawDay = raw.days[dayIndex]
    const dayLabel = asText(rawDay?.name).trim() || `Day ${dayIndex + 1}`

    if (!isRecord(rawDay)) {
      return { ok: false, error: `entry ${dayIndex + 1} in the "days" list is not a day object.` }
    }
    if (!Array.isArray(rawDay.exercises)) {
      return { ok: false, error: `day "${dayLabel}" has no "exercises" list, so the file cannot be read.` }
    }

    const day = {
      id: takeId(rawDay.id, 'day', dayIds),
      name: asText(rawDay.name, `Day ${dayIndex + 1}`),
      description: asText(rawDay.description),
      status: DAY_STATUSES.includes(rawDay.status) ? rawDay.status : 'not-started',
      isRest: rawDay.isRest === true,
      exercises: [],
    }
    if (typeof rawDay.name !== 'string' || !rawDay.name.trim()) {
      repairs.push(`day ${dayIndex + 1} had no name (set to "${day.name}")`)
    }
    if (!DAY_STATUSES.includes(rawDay.status)) {
      repairs.push(`"${day.name}" had no valid status (set to Not Started)`)
    }

    const exerciseIds = new Set()
    for (let exerciseIndex = 0; exerciseIndex < rawDay.exercises.length; exerciseIndex += 1) {
      const rawExercise = rawDay.exercises[exerciseIndex]
      const exerciseLabel = asText(rawExercise?.name).trim() || `exercise ${exerciseIndex + 1}`

      if (!isRecord(rawExercise)) {
        return { ok: false, error: `${exerciseLabel} on "${day.name}" is not an exercise object.` }
      }
      if (rawExercise.sets !== undefined && rawExercise.sets !== null && !Array.isArray(rawExercise.sets)) {
        return { ok: false, error: `"${exerciseLabel}" on "${day.name}" has a "sets" value that is not a list.` }
      }

      const exercise = {
        id: takeId(rawExercise.id, 'exercise', exerciseIds),
        name: asText(rawExercise.name, `Exercise ${exerciseIndex + 1}`).trim() || `Exercise ${exerciseIndex + 1}`,
        description: asText(rawExercise.description),
        completed: rawExercise.completed === true,
        sets: [],
      }
      if (!Array.isArray(rawExercise.sets)) {
        repairs.push(`"${exercise.name}" on "${day.name}" had no sets list (added an empty one)`)
      }
      if (typeof rawExercise.name !== 'string' || !rawExercise.name.trim()) {
        repairs.push(`an exercise on "${day.name}" had no name (set to "${exercise.name}")`)
      }

      const setIds = new Set()
      const rawSets = Array.isArray(rawExercise.sets) ? rawExercise.sets : []
      for (let setIndex = 0; setIndex < rawSets.length; setIndex += 1) {
        const rawSet = rawSets[setIndex]
        if (!isRecord(rawSet)) {
          repairs.push(`a set on "${exercise.name}" was not a set object (replaced with an empty set)`)
          exercise.sets.push({ id: makeId('set'), index: setIndex, weight: '', reps: '', notes: '' })
          continue
        }
        exercise.sets.push({
          id: takeId(rawSet.id, 'set', setIds),
          index: Number.isInteger(rawSet.index) ? rawSet.index : setIndex,
          weight: asText(rawSet.weight),
          reps: asText(rawSet.reps),
          notes: asText(rawSet.notes),
        })
        if (rawSet.id === undefined) {
          repairs.push(`a set on "${exercise.name}" had no id (rebuilt it)`)
        }
      }

      day.exercises.push(exercise)
    }

    days.push(day)
  }

  return { ok: true, days, repairs }
}

export function isValidWorkoutData(data) {
  return normaliseWorkoutData(data).ok
}

// Rest values are stored with English units ("2-3 min", "60 sec"). Read through
// a copy key so the unit follows the interface language; anything unexpected is
// returned untouched.
export function localizeRest(rest, t) {
  const match = /^(\d+(?:\s*[-\u2013]\s*\d+)?)\s*(min|sec)$/i.exec(String(rest || '').trim())
  if (!match || typeof t !== 'function') return rest
  return t(`program.restUnit.${match[2].toLowerCase()}`, { n: match[1] })
}

// Program day titles and focus lines are the app's own labels, so they are read
// through copy keys. Anything with no key comes back exactly as the data has it.
const slug = (text) =>
  String(text || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const keyed = (prefix, value, t) => {
  const id = slug(value)
  if (!id || typeof t !== 'function') return value
  const key = `${prefix}.${id}`
  const text = t(key)
  return text === key ? value : text
}

export function dayTitle(title, t) {
  return keyed('program.dayTitle', title, t)
}

export function dayFocus(focus, t) {
  return keyed('program.dayFocus', focus, t)
}

// Session lengths are stored as "60-75 min"; the unit belongs to the language.
export function sessionMinutes(session) {
  return String(session || '').replace(/\s*min\s*$/i, '').trim()
}

// Program names are the app's own labels, so they are read through copy keys.
// A program with no key keeps the name the data holds.
export function programName(program, t) {
  if (!program) return ''
  const key = `program.name.${program.id}`
  const text = t(key)
  return text === key ? program.name : text
}
