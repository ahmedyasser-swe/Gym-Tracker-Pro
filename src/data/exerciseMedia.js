// Exercise animations come from the Open Exercises Dataset (laurentwu), which
// ships an animated WebP of the movement for every exercise and is licensed
// CC BY 4.0. We point at its files on the dataset's own host rather than
// copying ~150 MB into this repo, so the credit line in Settings has to stay
// visible: attribution is the condition of the licence.
//
// The mapping is by name, one entry per exercise this app uses. Where the
// dataset has no record for the movement we picked (skull crusher, cable
// crunch, chest-supported row), the entry below names the closest real
// movement instead, and the details sheet says which one it is showing.

const MEDIA_BASE = 'https://laurentwu.github.io/open-exercises-dataset/'

export const MEDIA_CREDIT = {
  title: 'Exercise animations',
  text: 'The exercise animations and steps come from the Open Exercises Dataset by Laurent Wu, used under the Creative Commons Attribution 4.0 licence.',
  datasetUrl: 'https://github.com/laurentwu/open-exercises-dataset',
  licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
}

// app exercise id -> the dataset record that shows it
export const EXERCISE_MEDIA = {
  'back-squat': { name: "Barbell Back Squat", file: "media/barbell-back-squat.webp" },
  'front-squat': { name: "Barbell Front Squat", file: "media/barbell-front-squat.webp" },
  'leg-press': { name: "Leg Press", file: "media/leg-press.webp" },
  'leg-extension': { name: "Leg Extension", file: "media/leg-extension.webp" },
  'leg-curl': { name: "Seated Leg Curl", file: "media/seated-leg-curl.webp" },
  'romanian-deadlift': { name: "Barbell Romanian Deadlift", file: "media/barbell-romanian-deadlift.webp" },
  'deadlift': { name: "Barbell Deadlift", file: "media/barbell-deadlift.webp" },
  'hip-thrust': { name: "Barbell Hip Thrust", file: "media/barbell-hip-thrust.webp" },
  'bulgarian-split-squat': { name: "Dumbbell Bulgarian Split Squat", file: "media/dumbbell-bulgarian-split-squat.webp" },
  'walking-lunge': { name: "Dumbbell Walking Lunge", file: "media/dumbbell-walking-lunge.webp" },
  'standing-calf-raise': { name: "Machine Standing Calf Raise", file: "media/machine-standing-calf-raise.webp" },
  'seated-calf-raise': { name: "Seated Calf Raise", file: "media/seated-calf-raise.webp" },
  'bench-press': { name: "Barbell Bench Press", file: "media/barbell-bench-press.webp" },
  'incline-barbell-press': { name: "Barbell Incline Bench Press", file: "media/barbell-incline-bench-press.webp" },
  'incline-dumbbell-press': { name: "Dumbbell Incline Bench Press", file: "media/dumbbell-incline-bench-press.webp" },
  'dumbbell-bench-press': { name: "Dumbbell Bench Press", file: "media/dumbbell-bench-press.webp" },
  'cable-fly': { name: "Cable Standing Chest Fly", file: "media/cable-standing-chest-fly.webp" },
  'pec-deck': { name: "Pec Deck Fly", file: "media/pec-deck-fly.webp" },
  'dip': { name: "Chest Dip", file: "media/chest-dip.webp" },
  'overhead-press': { name: "Barbell Overhead Press", file: "media/barbell-overhead-press.webp" },
  'seated-dumbbell-shoulder-press': { name: "Dumbbell Seated Shoulder Press", file: "media/dumbbell-seated-shoulder-press.webp" },
  'dumbbell-lateral-raise': { name: "Dumbbell Lateral Raise", file: "media/dumbbell-lateral-raise.webp" },
  'cable-lateral-raise': { name: "Cable Lateral Raise", file: "media/cable-lateral-raise.webp" },
  'rear-delt-fly': { name: "Dumbbell Reverse Fly", file: "media/dumbbell-reverse-fly.webp" },
  'face-pull': { name: "Cable Face Pull", file: "media/cable-face-pull.webp" },
  'pull-up': { name: "Pull-Up", file: "media/pull-up.webp" },
  'lat-pulldown': { name: "Lat Pulldown", file: "media/lat-pulldown.webp" },
  'barbell-row': { name: "Barbell Bent-Over Row", file: "media/barbell-bent-over-row.webp" },
  'chest-supported-row': { name: "Dumbbell Incline Row", file: "media/dumbbell-incline-row.webp" },
  'seated-cable-row': { name: "Cable Seated Row", file: "media/cable-seated-row.webp" },
  'straight-arm-pulldown': { name: "Cable Straight-Arm Pulldown", file: "media/cable-straight-arm-pulldown.webp" },
  'dumbbell-pullover': { name: "Dumbbell Pullover", file: "media/dumbbell-pullover.webp" },
  'barbell-curl': { name: "Barbell Curl", file: "media/barbell-curl.webp" },
  'hammer-curl': { name: "Dumbbell Hammer Curl", file: "media/dumbbell-hammer-curl.webp" },
  'incline-dumbbell-curl': { name: "Dumbbell Incline Curl", file: "media/dumbbell-incline-curl.webp" },
  'preacher-curl': { name: "Barbell Preacher Curl", file: "media/barbell-preacher-curl.webp" },
  'triceps-pushdown': { name: "Cable Rope Triceps Pushdown", file: "media/cable-rope-triceps-pushdown.webp" },
  'overhead-cable-extension': { name: "Cable Overhead Triceps Extension", file: "media/cable-overhead-triceps-extension.webp" },
  'skull-crusher': { name: "Barbell Lying Triceps Extension", file: "media/barbell-lying-triceps-extension.webp" },
  'plank': { name: "Plank", file: "media/plank.webp" },
  'hanging-leg-raise': { name: "Hanging Leg Raise", file: "media/hanging-leg-raise.webp" },
  'cable-crunch': { name: "Cable Kneeling Crunch", file: "media/cable-kneeling-crunch.webp" },
}

/** The animation for an exercise id, or null when there is no record for it. */
export function exerciseMedia(id) {
  return EXERCISE_MEDIA[id] || null
}

export function exerciseMediaUrl(id) {
  const entry = EXERCISE_MEDIA[id]
  return entry ? MEDIA_BASE + entry.file : null
}
