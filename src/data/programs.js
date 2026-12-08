// Ready-made training programs, written for someone who has just joined a gym
// and does not know what to put in their plan yet.
//
// Two layers live here:
//   EXERCISES - one record per movement: its name, what it trains, how to do it,
//               and the animation the details view shows.
//   PROGRAMS  - the well-known splits, each laid out across a full week. A day
//               only points at an exercise id and adds the sets, reps and rest
//               for that program, so the same movement is described once.
//
// `image` is filled in by resolveExercise from the Open Exercises Dataset (see
// exerciseMedia.js): an animated WebP of the movement. The details view falls
// back to a placeholder when a movement has no record there.

import { EXERCISE_MEDIA, exerciseMediaUrl } from './exerciseMedia.js'

export const EXERCISES = {
  'back-squat': {
    name: 'Back Squat',
    muscles: 'Quads, glutes',
    equipment: 'Barbell',
    howto: [
      'Set the bar on your upper back, not on your neck, and stand with your feet about shoulder width apart.',
      'Brace your stomach, then sit down and back until your thighs are at least parallel to the floor.',
      'Push the floor away and stand up without letting your knees cave inward.',
    ],
    cue: 'Chest up and knees tracking over your toes, the same path down and up.',
    image: null,
    imageAlt: 'A lifter at the bottom of a barbell back squat.',
  },
  'front-squat': {
    name: 'Front Squat',
    muscles: 'Quads, core',
    equipment: 'Barbell',
    howto: [
      'Rest the bar on the front of your shoulders and keep your elbows high.',
      'Squat down keeping your torso as upright as you can.',
      'Drive up through the whole foot and keep the elbows up out of the bottom.',
    ],
    cue: 'Elbows high the whole set. If they drop, the bar rolls forward and you lose it.',
    image: null,
    imageAlt: 'A lifter in the front rack position of a barbell front squat.',
  },
  'leg-press': {
    name: 'Leg Press',
    muscles: 'Quads, glutes',
    equipment: 'Machine',
    howto: [
      'Sit with your back and hips flat against the pad and your feet shoulder width on the platform.',
      'Lower the platform until your knees are at about 90 degrees, no further.',
      'Press back up without snapping your knees straight at the top.',
    ],
    cue: 'Never let your lower back round off the pad at the bottom.',
    image: null,
    imageAlt: 'A lifter seated at a 45 degree leg press machine.',
  },
  'leg-extension': {
    name: 'Leg Extension',
    muscles: 'Quads',
    equipment: 'Machine',
    howto: [
      'Line your knee joint up with the machine pivot and put the pad on your shins.',
      'Straighten your legs until your knees are locked, then pause for a second.',
      'Lower slowly, taking about three seconds on the way down.',
    ],
    cue: 'Slow on the way down. That is where most of the work happens.',
    image: null,
    imageAlt: 'A lifter seated on a leg extension machine with legs straight.',
  },
  'leg-curl': {
    name: 'Seated Leg Curl',
    muscles: 'Hamstrings',
    equipment: 'Machine',
    howto: [
      'Set the pad just above your heels and pull the back pad snug against your thighs.',
      'Curl your heels down and under as far as they go.',
      'Return slowly until your legs are almost straight.',
    ],
    cue: 'Hips stay glued to the seat. Do not lift them to cheat the last rep.',
    image: null,
    imageAlt: 'A lifter on a seated leg curl machine, heels pulled under.',
  },
  'romanian-deadlift': {
    name: 'Romanian Deadlift',
    muscles: 'Hamstrings, glutes',
    equipment: 'Barbell',
    howto: [
      'Stand tall holding the bar at your thighs with your knees slightly bent.',
      'Push your hips back and let the bar slide down your legs until you feel a stretch in your hamstrings.',
      'Drive your hips forward to stand, keeping the bar against your legs.',
    ],
    cue: 'Back flat the whole time. This is a hip hinge, not a squat.',
    image: null,
    imageAlt: 'A lifter hinging at the hips with a barbell lowered along the shins.',
  },
  deadlift: {
    name: 'Deadlift',
    muscles: 'Back, glutes, hamstrings',
    equipment: 'Barbell',
    howto: [
      'Stand with the bar over the middle of your feet and your shins almost touching it.',
      'Take the bar, flatten your back, then push the floor away as you stand up.',
      'Lower it back to the floor by pushing your hips back first.',
    ],
    cue: 'The bar stays in contact with your legs and your chest and hips rise together.',
    image: null,
    imageAlt: 'A lifter lifting a barbell from the floor with a flat back.',
  },
  'hip-thrust': {
    name: 'Hip Thrust',
    muscles: 'Glutes',
    equipment: 'Barbell',
    howto: [
      'Sit with your upper back on a bench and the bar across your hips.',
      'Drive through your heels and lift your hips until your body is one straight line.',
      'Squeeze your glutes at the top, then lower under control.',
    ],
    cue: 'Finish with your ribs down and glutes hard, not your lower back arched.',
    image: null,
    imageAlt: 'A lifter at the top of a barbell hip thrust with the back on a bench.',
  },
  'bulgarian-split-squat': {
    name: 'Bulgarian Split Squat',
    muscles: 'Quads, glutes',
    equipment: 'Dumbbells',
    howto: [
      'Rest the top of your back foot on a bench behind you and step the front foot forward.',
      'Lower straight down until your front thigh is close to parallel to the floor.',
      'Push through the front foot to stand back up.',
    ],
    cue: 'Most of your weight stays on the front leg. The back foot is only a kickstand.',
    image: null,
    imageAlt: 'A lifter in a split squat with the rear foot on a bench.',
  },
  'walking-lunge': {
    name: 'Walking Lunge',
    muscles: 'Quads, glutes',
    equipment: 'Dumbbells',
    howto: [
      'Step forward and lower until both knees are at about 90 degrees.',
      'Push through the front heel and bring the back leg through into the next step.',
      'Keep your torso upright the whole way.',
    ],
    cue: 'Step far enough that your front knee stays over your foot.',
    image: null,
    imageAlt: 'A lifter mid stride in a walking lunge holding dumbbells.',
  },
  'standing-calf-raise': {
    name: 'Standing Calf Raise',
    muscles: 'Calves',
    equipment: 'Machine',
    howto: [
      'Stand with the balls of your feet on the platform and your heels hanging off.',
      'Let your heels drop for a full stretch.',
      'Rise as high as you can onto your toes and hold for a second.',
    ],
    cue: 'Full stretch at the bottom and full squeeze at the top. Half reps do nothing here.',
    image: null,
    imageAlt: 'A lifter at the top of a standing calf raise on a machine.',
  },
  'seated-calf-raise': {
    name: 'Seated Calf Raise',
    muscles: 'Calves',
    equipment: 'Machine',
    howto: [
      'Sit with the pads on your knees and the balls of your feet on the platform.',
      'Let your heels drop for a stretch.',
      'Push up onto your toes and squeeze at the top.',
    ],
    cue: 'The bent knee reaches the deeper calf muscle, so go slow and use full range.',
    image: null,
    imageAlt: 'A lifter on a seated calf raise machine with heels dropped.',
  },
  'bench-press': {
    name: 'Bench Press',
    muscles: 'Chest, triceps',
    equipment: 'Barbell',
    howto: [
      'Lie with your eyes under the bar, feet flat on the floor, and grip slightly wider than shoulder width.',
      'Lower the bar to the middle of your chest with your elbows tucked at about 45 degrees.',
      'Press it back up and slightly toward your face.',
    ],
    cue: 'Shoulder blades pulled back and down, and do not bounce the bar off your chest.',
    image: null,
    imageAlt: 'A lifter lowering a barbell to the chest on a flat bench.',
  },
  'incline-barbell-press': {
    name: 'Incline Barbell Press',
    muscles: 'Upper chest, triceps',
    equipment: 'Barbell',
    howto: [
      'Set the bench to about 30 degrees.',
      'Lower the bar to your upper chest with your elbows tucked.',
      'Press up and slightly back over your shoulders.',
    ],
    cue: 'Steeper than 45 degrees turns this into a shoulder press.',
    image: null,
    imageAlt: 'A lifter pressing a barbell on a low incline bench.',
  },
  'incline-dumbbell-press': {
    name: 'Incline Dumbbell Press',
    muscles: 'Upper chest, shoulders',
    equipment: 'Dumbbells',
    howto: [
      'Sit on an incline bench with a dumbbell in each hand at chest level.',
      'Press them up until they are over your upper chest, not over your face.',
      'Lower until you feel a stretch across your chest.',
    ],
    cue: 'Keep the dumbbells over your elbows instead of drifting back over your head.',
    image: null,
    imageAlt: 'A lifter pressing two dumbbells on an incline bench.',
  },
  'dumbbell-bench-press': {
    name: 'Dumbbell Bench Press',
    muscles: 'Chest, triceps',
    equipment: 'Dumbbells',
    howto: [
      'Lie flat with a dumbbell in each hand and your feet flat on the floor.',
      'Press them up over your chest until your arms are straight.',
      'Lower slowly until your upper arms are level with your chest.',
    ],
    cue: 'Wrists stacked over elbows, and do not clang the dumbbells together at the top.',
    image: null,
    imageAlt: 'A lifter pressing dumbbells on a flat bench.',
  },
  'cable-fly': {
    name: 'Cable Fly',
    muscles: 'Chest',
    equipment: 'Cable',
    howto: [
      'Set the pulleys above shoulder height and take a handle in each hand.',
      'With a slight bend in your elbows, bring your hands together in front of your chest.',
      'Open your arms slowly until you feel a stretch.',
    ],
    cue: 'Think about hugging a tree. The elbows stay fixed and only the shoulders move.',
    image: null,
    imageAlt: 'A lifter bringing two cable handles together in front of the chest.',
  },
  'pec-deck': {
    name: 'Pec Deck',
    muscles: 'Chest',
    equipment: 'Machine',
    howto: [
      'Sit with your back flat against the pad and your forearms on the pads.',
      'Bring the pads together in front of your chest.',
      'Return slowly until you feel a stretch.',
    ],
    cue: 'Stop when your upper arms line up with your body. Going further strains the shoulder.',
    image: null,
    imageAlt: 'A lifter seated on a pec deck machine with pads together.',
  },
  dip: {
    name: 'Chest Dip',
    muscles: 'Chest, triceps',
    equipment: 'Bodyweight',
    howto: [
      'Take the bars with your arms straight and your chest leaning slightly forward.',
      'Lower until your upper arms are about parallel to the floor.',
      'Press back up without shrugging your shoulders toward your ears.',
    ],
    cue: 'Leaning forward hits the chest, staying upright hits the triceps.',
    image: null,
    imageAlt: 'A lifter at the bottom of a chest dip on parallel bars.',
  },
  'overhead-press': {
    name: 'Overhead Press',
    muscles: 'Shoulders, triceps',
    equipment: 'Barbell',
    howto: [
      'Stand with the bar at your collarbones and your hands just outside shoulder width.',
      'Brace your stomach and press the bar straight up, moving your head back slightly to clear it.',
      'Finish with the bar over the middle of your feet and your ribs down.',
    ],
    cue: 'Squeeze your glutes so you do not arch your lower back to finish the rep.',
    image: null,
    imageAlt: 'A lifter pressing a barbell overhead while standing.',
  },
  'seated-dumbbell-shoulder-press': {
    name: 'Seated Dumbbell Shoulder Press',
    muscles: 'Shoulders, triceps',
    equipment: 'Dumbbells',
    howto: [
      'Sit with back support and a dumbbell at each shoulder, palms facing forward.',
      'Press up until your arms are straight over your shoulders.',
      'Lower until your elbows are just below shoulder height.',
    ],
    cue: 'Do not let the dumbbells drift forward. Up and slightly back.',
    image: null,
    imageAlt: 'A lifter pressing two dumbbells overhead from a seated position.',
  },
  'dumbbell-lateral-raise': {
    name: 'Dumbbell Lateral Raise',
    muscles: 'Side shoulders',
    equipment: 'Dumbbells',
    howto: [
      'Stand with a light dumbbell in each hand at your sides and your elbows slightly bent.',
      'Raise your arms out to the sides until they are level with your shoulders.',
      'Lower slowly.',
    ],
    cue: 'Lead with your elbows, not your hands. Light weight and strict form.',
    image: null,
    imageAlt: 'A lifter raising dumbbells out to the sides to shoulder height.',
  },
  'cable-lateral-raise': {
    name: 'Cable Lateral Raise',
    muscles: 'Side shoulders',
    equipment: 'Cable',
    howto: [
      'Set a pulley at the lowest position and take the handle in the hand furthest from the stack.',
      'Raise your arm out to the side until it is level with your shoulder.',
      'Lower slowly against the cable.',
    ],
    cue: 'The cable keeps tension at the bottom, so keep every rep slow and controlled.',
    image: null,
    imageAlt: 'A lifter raising a low cable out to the side.',
  },
  'rear-delt-fly': {
    name: 'Rear Delt Fly',
    muscles: 'Rear shoulders',
    equipment: 'Dumbbells',
    howto: [
      'Bend forward at the hips with a light dumbbell in each hand and your back flat.',
      'Raise your arms out to the sides, leading with your elbows.',
      'Lower slowly.',
    ],
    cue: 'Small movement and light weight. If your traps take over, go lighter.',
    image: null,
    imageAlt: 'A lifter bent forward raising dumbbells out to the sides.',
  },
  'face-pull': {
    name: 'Face Pull',
    muscles: 'Rear shoulders, upper back',
    equipment: 'Cable',
    howto: [
      'Set the rope at face height and take it with both hands, palms facing in.',
      'Pull the rope toward your forehead, spreading your hands apart.',
      'Return slowly.',
    ],
    cue: 'Elbows high and wide. This is for the back of the shoulder, so keep it light.',
    image: null,
    imageAlt: 'A lifter pulling a rope attachment toward the face.',
  },
  'pull-up': {
    name: 'Pull-Up',
    muscles: 'Back, biceps',
    equipment: 'Bodyweight',
    howto: [
      'Hang from the bar with your hands a little wider than your shoulders.',
      'Pull your chest up toward the bar, driving your elbows down.',
      'Lower until your arms are straight.',
    ],
    cue: 'No swinging. If you cannot do five strict reps, use the assisted machine or a band.',
    image: null,
    imageAlt: 'A lifter pulling up on a bar with the chin near the bar.',
  },
  'lat-pulldown': {
    name: 'Lat Pulldown',
    muscles: 'Back, biceps',
    equipment: 'Cable',
    howto: [
      'Sit with your thighs under the pads and take the bar a little wider than your shoulders.',
      'Pull the bar to your upper chest, driving your elbows down and back.',
      'Let the bar rise until your arms are straight.',
    ],
    cue: 'Lean back slightly and hold that lean. Do not rock your torso to move the weight.',
    image: null,
    imageAlt: 'A lifter pulling a lat pulldown bar to the upper chest.',
  },
  'barbell-row': {
    name: 'Barbell Row',
    muscles: 'Back, biceps',
    equipment: 'Barbell',
    howto: [
      'Bend at the hips with the bar hanging at arm\'s length and your back flat.',
      'Pull the bar to your lower chest or upper stomach.',
      'Lower it under control without letting your back round.',
    ],
    cue: 'Your torso stays still. Only the arms move.',
    image: null,
    imageAlt: 'A lifter rowing a barbell toward the stomach while hinged forward.',
  },
  'chest-supported-row': {
    name: 'Chest-Supported Row',
    muscles: 'Back',
    equipment: 'Dumbbells',
    howto: [
      'Lie chest down on an incline bench with a dumbbell in each hand.',
      'Pull the dumbbells up to your ribs.',
      'Lower slowly until your arms are straight.',
    ],
    cue: 'The bench takes your lower back out of it, so focus on the squeeze.',
    image: null,
    imageAlt: 'A lifter rowing dumbbells while lying chest down on an incline bench.',
  },
  'seated-cable-row': {
    name: 'Seated Cable Row',
    muscles: 'Back, biceps',
    equipment: 'Cable',
    howto: [
      'Sit with your feet braced and take the handle with your arms straight.',
      'Pull the handle to your stomach, driving your elbows back.',
      'Let it return until your shoulder blades reach forward.',
    ],
    cue: 'Sit tall. Do not lean back to pull more weight.',
    image: null,
    imageAlt: 'A lifter rowing a cable handle to the stomach while seated.',
  },
  'straight-arm-pulldown': {
    name: 'Straight-Arm Pulldown',
    muscles: 'Lats',
    equipment: 'Cable',
    howto: [
      'Stand facing a high pulley and take the bar with your arms straight.',
      'Push the bar down in an arc to your thighs, keeping your elbows almost straight.',
      'Let it rise until you feel your lats stretch.',
    ],
    cue: 'Arms stay straight. This is a shoulder movement, not a triceps one.',
    image: null,
    imageAlt: 'A lifter pushing a cable bar down in an arc with straight arms.',
  },
  'dumbbell-pullover': {
    name: 'Dumbbell Pullover',
    muscles: 'Lats, chest',
    equipment: 'Dumbbells',
    howto: [
      'Lie on a bench holding one dumbbell over your chest with both hands.',
      'Lower it back over your head until you feel a stretch in your lats.',
      'Bring it back over your chest.',
    ],
    cue: 'Keep a slight bend in the elbows and stop before your shoulders feel pinched.',
    image: null,
    imageAlt: 'A lifter lowering a dumbbell behind the head on a flat bench.',
  },
  'barbell-curl': {
    name: 'Barbell Curl',
    muscles: 'Biceps',
    equipment: 'Barbell',
    howto: [
      'Stand with the bar at arm\'s length, palms up, and your elbows close to your sides.',
      'Curl the bar up without moving your elbows forward.',
      'Lower slowly to a full stretch.',
    ],
    cue: 'Elbows stay pinned. Swinging is the most common way this gets faked.',
    image: null,
    imageAlt: 'A lifter curling a barbell with elbows at the sides.',
  },
  'hammer-curl': {
    name: 'Hammer Curl',
    muscles: 'Biceps, forearms',
    equipment: 'Dumbbells',
    howto: [
      'Hold a dumbbell in each hand with your palms facing each other.',
      'Curl up keeping the palms facing in the whole way.',
      'Lower slowly.',
    ],
    cue: 'This hits the forearm side of the arm. Keep the elbows still.',
    image: null,
    imageAlt: 'A lifter curling dumbbells with palms facing each other.',
  },
  'incline-dumbbell-curl': {
    name: 'Incline Dumbbell Curl',
    muscles: 'Biceps',
    equipment: 'Dumbbells',
    howto: [
      'Sit back on an incline bench with your arms hanging straight down.',
      'Curl the dumbbells up without letting your upper arms move forward.',
      'Lower all the way to a full stretch.',
    ],
    cue: 'Starting with your arms hanging gives the biceps a bigger stretch than a standing curl.',
    image: null,
    imageAlt: 'A lifter curling dumbbells while sitting back on an incline bench.',
  },
  'preacher-curl': {
    name: 'Preacher Curl',
    muscles: 'Biceps',
    equipment: 'Barbell',
    howto: [
      'Sit at the preacher bench with the backs of your upper arms flat on the pad.',
      'Curl the bar up toward your chin.',
      'Lower slowly until your arms are almost straight.',
    ],
    cue: 'Do not let the weight drop at the bottom. That is where elbows get hurt.',
    image: null,
    imageAlt: 'A lifter curling a bar on a preacher bench.',
  },
  'triceps-pushdown': {
    name: 'Rope Pushdown',
    muscles: 'Triceps',
    equipment: 'Cable',
    howto: [
      'Take the rope on a high pulley with your elbows at your sides.',
      'Push down and spread the ends apart at the bottom.',
      'Let your hands rise only to chest height.',
    ],
    cue: 'Upper arms do not move. If your elbows drift, the weight is too heavy.',
    image: null,
    imageAlt: 'A lifter pushing a rope attachment down on a cable stack.',
  },
  'overhead-cable-extension': {
    name: 'Overhead Cable Extension',
    muscles: 'Triceps',
    equipment: 'Cable',
    howto: [
      'Take the rope behind your head with your elbows pointing up.',
      'Straighten your arms over your head.',
      'Lower slowly behind your head.',
    ],
    cue: 'Keep the elbows narrow and still. This is the long head of the triceps.',
    image: null,
    imageAlt: 'A lifter extending a rope overhead on a cable stack.',
  },
  'skull-crusher': {
    name: 'Skull Crusher',
    muscles: 'Triceps',
    equipment: 'Barbell',
    howto: [
      'Lie on a bench holding a bar over your chest with your arms straight.',
      'Bend only at the elbows and lower the bar toward your forehead.',
      'Straighten your arms back up.',
    ],
    cue: 'Upper arms stay vertical. Move only from the elbow.',
    image: null,
    imageAlt: 'A lifter lowering a bar toward the forehead on a bench.',
  },
  plank: {
    name: 'Plank',
    muscles: 'Core',
    equipment: 'Bodyweight',
    howto: [
      'Rest on your forearms and toes with your body in one straight line.',
      'Squeeze your glutes and pull your ribs down.',
      'Breathe normally and hold.',
    ],
    cue: 'If your hips sag, end the set. Quality over time.',
    image: null,
    imageAlt: 'A person holding a forearm plank.',
  },
  'hanging-leg-raise': {
    name: 'Hanging Leg Raise',
    muscles: 'Core',
    equipment: 'Bodyweight',
    howto: [
      'Hang from a bar with your arms straight.',
      'Raise your legs until your thighs pass parallel and curl your hips up.',
      'Lower slowly without swinging.',
    ],
    cue: 'Curl your pelvis at the top so the work is your abs, not just your hip flexors.',
    image: null,
    imageAlt: 'A lifter hanging from a bar with the legs raised.',
  },
  'cable-crunch': {
    name: 'Cable Crunch',
    muscles: 'Core',
    equipment: 'Cable',
    howto: [
      'Kneel facing a high pulley and hold the rope beside your head.',
      'Crunch down by rounding your upper back toward your hips.',
      'Return slowly until your abs stretch.',
    ],
    cue: 'Hips stay still. The movement comes from your stomach, not your arms.',
    image: null,
    imageAlt: 'A lifter kneeling and crunching down on a cable stack.',
  },
}

// `week` is Monday to Sunday. A number is the 1-based training day for that
// weekday, and 0 is a rest day. It only drives the week ribbon on screen.
export const PROGRAMS = [
  {
    id: 'full-body',
    name: 'Full Body Starter',
    short: 'FB',
    level: 'Beginner',
    tagline: 'Three short sessions a week. The fastest way to learn the main lifts.',
    split:
      'Every session trains the whole body: a squat, a push, a pull, a hinge and some core work, three times a week. Each muscle is trained often instead of once, and you repeat the same few movements until they feel natural.',
    suits: 'A true beginner. This is the one to pick for your first three to six months.',
    suitsShort: 'First three to six months of training',
    sessionLook:
      'Every session looks roughly the same shape - squat, press, pull, hinge, core - with the order changed, so nothing is ever completely new.',
    session: '45-60 min',
    focus: ['Full body'],
    week: [1, 0, 2, 0, 3, 0, 0],
    days: [
      {
        title: 'Full Body A',
        focus: 'Squat, push, pull',
        exercises: [
          { id: 'back-squat', sets: 3, reps: '5-8', rest: '2-3 min' },
          { id: 'bench-press', sets: 3, reps: '5-8', rest: '2-3 min' },
          { id: 'lat-pulldown', sets: 3, reps: '8-12', rest: '90 sec' },
          { id: 'romanian-deadlift', sets: 3, reps: '8-10', rest: '2 min' },
          { id: 'plank', sets: 3, reps: '30-45 sec', rest: '60 sec' },
        ],
      },
      {
        title: 'Full Body B',
        focus: 'Hinge, press, row',
        exercises: [
          { id: 'romanian-deadlift', sets: 3, reps: '6-8', rest: '2-3 min' },
          { id: 'incline-dumbbell-press', sets: 3, reps: '8-12', rest: '2 min' },
          { id: 'seated-cable-row', sets: 3, reps: '8-12', rest: '90 sec' },
          { id: 'walking-lunge', sets: 2, reps: '10 per leg', rest: '90 sec' },
          { id: 'cable-crunch', sets: 3, reps: '12-15', rest: '60 sec' },
        ],
      },
      {
        title: 'Full Body C',
        focus: 'Legs, shoulders, back',
        exercises: [
          { id: 'leg-press', sets: 3, reps: '10-12', rest: '2 min' },
          { id: 'overhead-press', sets: 3, reps: '6-10', rest: '2 min' },
          { id: 'pull-up', sets: 3, reps: '5-8', rest: '2 min' },
          { id: 'leg-curl', sets: 3, reps: '10-12', rest: '90 sec' },
          { id: 'face-pull', sets: 2, reps: '15', rest: '60 sec' },
        ],
      },
    ],
  },
  {
    id: 'ppl',
    name: 'Push Pull Legs',
    short: 'PPL',
    level: 'Intermediate',
    tagline: 'Six days, two rounds: push one day, pull the next, then legs.',
    split:
      'Push days train chest, shoulders and triceps. Pull days train back and biceps. Leg days train quads, hamstrings and calves. Muscles that work together are trained together, so each group gets a full session and then rests while the others work.',
    suits: 'Someone with a few months of training behind them who can get to the gym most days.',
    suitsShort: 'A few months in, can train most days',
    sessionLook:
      'Each session hits one pattern of movement - push, then pull, then legs - and the whole thing runs twice in a week, so everything is trained twice.',
    session: '60-75 min',
    focus: ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms'],
    week: [1, 2, 3, 4, 5, 6, 0],
    days: [
      {
        title: 'Push A',
        focus: 'Chest, shoulders, triceps',
        exercises: [
          { id: 'bench-press', sets: 4, reps: '6-8', rest: '2-3 min' },
          { id: 'seated-dumbbell-shoulder-press', sets: 3, reps: '8-10', rest: '2 min' },
          { id: 'incline-dumbbell-press', sets: 3, reps: '8-12', rest: '2 min' },
          { id: 'cable-lateral-raise', sets: 3, reps: '12-15', rest: '60 sec' },
          { id: 'triceps-pushdown', sets: 3, reps: '10-12', rest: '60 sec' },
          { id: 'overhead-cable-extension', sets: 3, reps: '10-12', rest: '60 sec' },
        ],
      },
      {
        title: 'Pull A',
        focus: 'Back, rear shoulders, biceps',
        exercises: [
          { id: 'barbell-row', sets: 4, reps: '6-8', rest: '2-3 min' },
          { id: 'lat-pulldown', sets: 3, reps: '8-12', rest: '2 min' },
          { id: 'seated-cable-row', sets: 3, reps: '10-12', rest: '90 sec' },
          { id: 'face-pull', sets: 3, reps: '15', rest: '60 sec' },
          { id: 'barbell-curl', sets: 3, reps: '8-12', rest: '60 sec' },
          { id: 'hammer-curl', sets: 3, reps: '10-12', rest: '60 sec' },
        ],
      },
      {
        title: 'Legs A',
        focus: 'Quads, hamstrings, calves',
        exercises: [
          { id: 'back-squat', sets: 4, reps: '6-8', rest: '3 min' },
          { id: 'romanian-deadlift', sets: 3, reps: '8-10', rest: '2-3 min' },
          { id: 'leg-press', sets: 3, reps: '10-12', rest: '2 min' },
          { id: 'leg-curl', sets: 3, reps: '10-12', rest: '90 sec' },
          { id: 'standing-calf-raise', sets: 4, reps: '12-15', rest: '60 sec' },
          { id: 'hanging-leg-raise', sets: 3, reps: '10-15', rest: '60 sec' },
        ],
      },
      {
        title: 'Push B',
        focus: 'Chest, shoulders, triceps',
        exercises: [
          { id: 'incline-barbell-press', sets: 4, reps: '6-8', rest: '2-3 min' },
          { id: 'overhead-press', sets: 3, reps: '6-8', rest: '2-3 min' },
          { id: 'cable-fly', sets: 3, reps: '12-15', rest: '60 sec' },
          { id: 'dumbbell-lateral-raise', sets: 3, reps: '12-15', rest: '60 sec' },
          { id: 'skull-crusher', sets: 3, reps: '10-12', rest: '90 sec' },
        ],
      },
      {
        title: 'Pull B',
        focus: 'Back, rear shoulders, biceps',
        exercises: [
          { id: 'pull-up', sets: 4, reps: '6-10', rest: '2-3 min' },
          { id: 'chest-supported-row', sets: 3, reps: '8-12', rest: '2 min' },
          { id: 'straight-arm-pulldown', sets: 3, reps: '12-15', rest: '60 sec' },
          { id: 'rear-delt-fly', sets: 3, reps: '15', rest: '60 sec' },
          { id: 'incline-dumbbell-curl', sets: 3, reps: '10-12', rest: '60 sec' },
        ],
      },
      {
        title: 'Legs B',
        focus: 'Quads, glutes, calves',
        exercises: [
          { id: 'front-squat', sets: 4, reps: '6-8', rest: '3 min' },
          { id: 'hip-thrust', sets: 3, reps: '8-10', rest: '2-3 min' },
          { id: 'bulgarian-split-squat', sets: 3, reps: '8-10 per leg', rest: '90 sec' },
          { id: 'leg-extension', sets: 3, reps: '12-15', rest: '60 sec' },
          { id: 'seated-calf-raise', sets: 4, reps: '15-20', rest: '60 sec' },
          { id: 'cable-crunch', sets: 3, reps: '12-15', rest: '60 sec' },
        ],
      },
    ],
  },
  {
    id: 'upper-lower',
    name: 'Upper / Lower',
    short: 'U/L',
    level: 'Beginner',
    tagline: 'Four days: one heavy upper and lower, one lighter round of each.',
    split:
      'Two upper-body days and two lower-body days, alternating through the week. Each half of the body is trained twice, with fewer exercises per session than a full-body day and more sets for each muscle.',
    suits: 'A true beginner, or someone finishing a full-body program who wants more work per muscle.',
    suitsShort: 'Beginners, or after a full-body program',
    sessionLook:
      'Four days a week: a heavier upper day and a heavier lower day, then a lighter upper and a lighter lower day.',
    session: '55-70 min',
    focus: ['Chest', 'Back', 'Legs', 'Shoulders'],
    week: [1, 2, 0, 3, 4, 0, 0],
    days: [
      {
        title: 'Upper A',
        focus: 'Heavier presses and rows',
        exercises: [
          { id: 'bench-press', sets: 4, reps: '5-6', rest: '3 min' },
          { id: 'barbell-row', sets: 4, reps: '6-8', rest: '2-3 min' },
          { id: 'overhead-press', sets: 3, reps: '6-8', rest: '2-3 min' },
          { id: 'lat-pulldown', sets: 3, reps: '8-10', rest: '90 sec' },
          { id: 'barbell-curl', sets: 3, reps: '10', rest: '60 sec' },
          { id: 'triceps-pushdown', sets: 3, reps: '10', rest: '60 sec' },
        ],
      },
      {
        title: 'Lower A',
        focus: 'Squat focus',
        exercises: [
          { id: 'back-squat', sets: 4, reps: '5-6', rest: '3 min' },
          { id: 'romanian-deadlift', sets: 3, reps: '8', rest: '2-3 min' },
          { id: 'leg-press', sets: 3, reps: '10', rest: '2 min' },
          { id: 'leg-curl', sets: 3, reps: '10-12', rest: '90 sec' },
          { id: 'standing-calf-raise', sets: 4, reps: '12', rest: '60 sec' },
          { id: 'hanging-leg-raise', sets: 3, reps: '10-15', rest: '60 sec' },
        ],
      },
      {
        title: 'Upper B',
        focus: 'More reps, more machines',
        exercises: [
          { id: 'incline-dumbbell-press', sets: 4, reps: '8-12', rest: '2 min' },
          { id: 'chest-supported-row', sets: 4, reps: '8-12', rest: '2 min' },
          { id: 'cable-lateral-raise', sets: 3, reps: '12-15', rest: '60 sec' },
          { id: 'lat-pulldown', sets: 3, reps: '10-12', rest: '90 sec' },
          { id: 'incline-dumbbell-curl', sets: 3, reps: '10-12', rest: '60 sec' },
          { id: 'overhead-cable-extension', sets: 3, reps: '10-12', rest: '60 sec' },
        ],
      },
      {
        title: 'Lower B',
        focus: 'Hinge focus',
        exercises: [
          { id: 'deadlift', sets: 4, reps: '5', rest: '3 min' },
          { id: 'front-squat', sets: 3, reps: '8', rest: '2-3 min' },
          { id: 'bulgarian-split-squat', sets: 3, reps: '10 per leg', rest: '90 sec' },
          { id: 'leg-extension', sets: 3, reps: '12-15', rest: '60 sec' },
          { id: 'seated-calf-raise', sets: 4, reps: '15', rest: '60 sec' },
          { id: 'cable-crunch', sets: 3, reps: '12', rest: '60 sec' },
        ],
      },
    ],
  },
  {
    id: 'anterior-posterior',
    name: 'Anterior / Posterior',
    short: 'A/P',
    level: 'Intermediate',
    tagline: 'Four days split by what the muscle does: front of the body, then back.',
    split:
      'The week is split by what the muscle does rather than where it sits. One day trains the front of the body - squatting and pressing - and the next trains the back - hinging and pulling. Your back gets a whole session instead of the last few sets of an upper day.',
    suits: 'Someone with a few months behind them who wants more direct back work.',
    suitsShort: 'A few months in, wants more back work',
    sessionLook:
      'Four days a week, alternating front and back, so each pattern of movement comes up twice.',
    session: '60-70 min',
    focus: ['Quads', 'Chest', 'Back', 'Hamstrings', 'Shoulders'],
    week: [1, 2, 0, 3, 4, 0, 0],
    days: [
      {
        title: 'Anterior 1',
        focus: 'Quads, chest, shoulders',
        exercises: [
          { id: 'back-squat', sets: 4, reps: '6-8', rest: '3 min' },
          { id: 'incline-barbell-press', sets: 4, reps: '6-8', rest: '2-3 min' },
          { id: 'leg-extension', sets: 3, reps: '12-15', rest: '60 sec' },
          { id: 'seated-dumbbell-shoulder-press', sets: 3, reps: '8-10', rest: '2 min' },
          { id: 'cable-fly', sets: 3, reps: '12-15', rest: '60 sec' },
          { id: 'hanging-leg-raise', sets: 3, reps: '10-15', rest: '60 sec' },
        ],
      },
      {
        title: 'Posterior 1',
        focus: 'Back, hamstrings, glutes',
        exercises: [
          { id: 'deadlift', sets: 4, reps: '5', rest: '3 min' },
          { id: 'pull-up', sets: 4, reps: '6-10', rest: '2-3 min' },
          { id: 'leg-curl', sets: 3, reps: '10-12', rest: '90 sec' },
          { id: 'chest-supported-row', sets: 3, reps: '8-12', rest: '2 min' },
          { id: 'face-pull', sets: 3, reps: '15', rest: '60 sec' },
          { id: 'standing-calf-raise', sets: 4, reps: '12-15', rest: '60 sec' },
        ],
      },
      {
        title: 'Anterior 2',
        focus: 'Quads, chest, arms',
        exercises: [
          { id: 'front-squat', sets: 4, reps: '6-8', rest: '3 min' },
          { id: 'dumbbell-bench-press', sets: 4, reps: '8-12', rest: '2 min' },
          { id: 'walking-lunge', sets: 3, reps: '10 per leg', rest: '90 sec' },
          { id: 'overhead-press', sets: 3, reps: '8-10', rest: '2 min' },
          { id: 'triceps-pushdown', sets: 3, reps: '10-12', rest: '60 sec' },
          { id: 'cable-crunch', sets: 3, reps: '12-15', rest: '60 sec' },
        ],
      },
      {
        title: 'Posterior 2',
        focus: 'Glutes, back, hamstrings',
        exercises: [
          { id: 'hip-thrust', sets: 4, reps: '8-10', rest: '2-3 min' },
          { id: 'barbell-row', sets: 4, reps: '6-8', rest: '2-3 min' },
          { id: 'romanian-deadlift', sets: 3, reps: '8-10', rest: '2 min' },
          { id: 'lat-pulldown', sets: 3, reps: '10-12', rest: '90 sec' },
          { id: 'rear-delt-fly', sets: 3, reps: '15', rest: '60 sec' },
          { id: 'seated-calf-raise', sets: 4, reps: '15-20', rest: '60 sec' },
        ],
      },
    ],
  },
  {
    id: 'arnold',
    name: 'Arnold Split',
    short: 'ARN',
    level: 'Advanced',
    tagline: 'Chest and back together, then shoulders and arms, then legs. Twice.',
    split:
      'Chest and back share a session, shoulders and arms share the next, then legs on their own, then the whole round repeats. Pairing a push with a pull on the same day keeps you moving between sets instead of standing around.',
    suits: 'Someone experienced, with a year or more of steady training. The amount of work per week is high.',
    suitsShort: 'A year or more of steady training',
    sessionLook:
      'Six days a week at roughly an hour and a quarter, with two sessions for every body part.',
    session: '75-90 min',
    focus: ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs'],
    week: [1, 2, 3, 4, 5, 6, 0],
    days: [
      {
        title: 'Chest & Back A',
        focus: 'Chest and back, alternating',
        exercises: [
          { id: 'bench-press', sets: 4, reps: '6-8', rest: '2-3 min' },
          { id: 'pull-up', sets: 4, reps: '6-10', rest: '2-3 min' },
          { id: 'incline-dumbbell-press', sets: 3, reps: '8-12', rest: '2 min' },
          { id: 'barbell-row', sets: 3, reps: '8-10', rest: '2 min' },
          { id: 'cable-fly', sets: 3, reps: '12-15', rest: '60 sec' },
          { id: 'straight-arm-pulldown', sets: 3, reps: '12-15', rest: '60 sec' },
        ],
      },
      {
        title: 'Shoulders & Arms A',
        focus: 'Shoulders, biceps, triceps',
        exercises: [
          { id: 'overhead-press', sets: 4, reps: '6-8', rest: '2-3 min' },
          { id: 'dumbbell-lateral-raise', sets: 4, reps: '12-15', rest: '60 sec' },
          { id: 'barbell-curl', sets: 3, reps: '8-12', rest: '60 sec' },
          { id: 'skull-crusher', sets: 3, reps: '10-12', rest: '90 sec' },
          { id: 'rear-delt-fly', sets: 3, reps: '15', rest: '60 sec' },
          { id: 'hammer-curl', sets: 3, reps: '10-12', rest: '60 sec' },
        ],
      },
      {
        title: 'Legs A',
        focus: 'Quads, hamstrings, calves',
        exercises: [
          { id: 'back-squat', sets: 4, reps: '6-8', rest: '3 min' },
          { id: 'leg-press', sets: 3, reps: '10-12', rest: '2 min' },
          { id: 'leg-curl', sets: 3, reps: '10-12', rest: '90 sec' },
          { id: 'standing-calf-raise', sets: 4, reps: '12-15', rest: '60 sec' },
          { id: 'hanging-leg-raise', sets: 3, reps: '10-15', rest: '60 sec' },
        ],
      },
      {
        title: 'Chest & Back B',
        focus: 'Chest and back, more volume',
        exercises: [
          { id: 'incline-barbell-press', sets: 4, reps: '6-8', rest: '2-3 min' },
          { id: 'lat-pulldown', sets: 4, reps: '8-12', rest: '2 min' },
          { id: 'dumbbell-bench-press', sets: 3, reps: '10-12', rest: '2 min' },
          { id: 'seated-cable-row', sets: 3, reps: '10-12', rest: '90 sec' },
          { id: 'cable-fly', sets: 3, reps: '15', rest: '60 sec' },
          { id: 'dumbbell-pullover', sets: 3, reps: '12', rest: '60 sec' },
        ],
      },
      {
        title: 'Shoulders & Arms B',
        focus: 'Shoulders, biceps, triceps',
        exercises: [
          { id: 'seated-dumbbell-shoulder-press', sets: 4, reps: '8-12', rest: '2 min' },
          { id: 'cable-lateral-raise', sets: 4, reps: '15', rest: '60 sec' },
          { id: 'incline-dumbbell-curl', sets: 3, reps: '10-12', rest: '60 sec' },
          { id: 'triceps-pushdown', sets: 3, reps: '12-15', rest: '60 sec' },
          { id: 'face-pull', sets: 3, reps: '15', rest: '60 sec' },
          { id: 'preacher-curl', sets: 3, reps: '10-12', rest: '60 sec' },
        ],
      },
      {
        title: 'Legs B',
        focus: 'Quads, glutes, calves',
        exercises: [
          { id: 'front-squat', sets: 4, reps: '6-8', rest: '3 min' },
          { id: 'romanian-deadlift', sets: 3, reps: '8-10', rest: '2 min' },
          { id: 'bulgarian-split-squat', sets: 3, reps: '10 per leg', rest: '90 sec' },
          { id: 'leg-extension', sets: 3, reps: '15', rest: '60 sec' },
          { id: 'seated-calf-raise', sets: 4, reps: '15-20', rest: '60 sec' },
          { id: 'cable-crunch', sets: 3, reps: '12-15', rest: '60 sec' },
        ],
      },
    ],
  },
  {
    id: 'bro-split',
    name: 'Body Part Split',
    short: 'BPS',
    level: 'Intermediate',
    tagline: 'One muscle group a day: chest, back, shoulders, arms, legs.',
    split:
      'One muscle group per day: chest, back, shoulders, arms, then legs. Each muscle gets a whole session to itself and then close to a week to recover before it comes round again.',
    suits: 'Someone with a few months behind them who likes one clear job per session.',
    suitsShort: 'A few months in, one body part a day',
    sessionLook:
      'Five days a week, one body part a day, about an hour each, with the whole week planned around the exercises you actually enjoy.',
    session: '60-75 min',
    focus: ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs'],
    week: [1, 2, 0, 3, 4, 5, 0],
    days: [
      {
        title: 'Chest',
        focus: 'Chest, triceps',
        exercises: [
          { id: 'bench-press', sets: 4, reps: '6-8', rest: '2-3 min' },
          { id: 'incline-dumbbell-press', sets: 4, reps: '8-12', rest: '2 min' },
          { id: 'cable-fly', sets: 3, reps: '12-15', rest: '60 sec' },
          { id: 'dip', sets: 3, reps: '8-12', rest: '2 min' },
          { id: 'pec-deck', sets: 3, reps: '15', rest: '60 sec' },
        ],
      },
      {
        title: 'Back',
        focus: 'Back, biceps',
        exercises: [
          { id: 'deadlift', sets: 4, reps: '5', rest: '3 min' },
          { id: 'lat-pulldown', sets: 4, reps: '8-12', rest: '2 min' },
          { id: 'barbell-row', sets: 4, reps: '6-8', rest: '2-3 min' },
          { id: 'seated-cable-row', sets: 3, reps: '10-12', rest: '90 sec' },
          { id: 'straight-arm-pulldown', sets: 3, reps: '15', rest: '60 sec' },
        ],
      },
      {
        title: 'Shoulders',
        focus: 'Shoulders, rear shoulders',
        exercises: [
          { id: 'overhead-press', sets: 4, reps: '6-8', rest: '2-3 min' },
          { id: 'seated-dumbbell-shoulder-press', sets: 3, reps: '8-12', rest: '2 min' },
          { id: 'dumbbell-lateral-raise', sets: 4, reps: '12-15', rest: '60 sec' },
          { id: 'rear-delt-fly', sets: 3, reps: '15', rest: '60 sec' },
          { id: 'face-pull', sets: 3, reps: '15', rest: '60 sec' },
        ],
      },
      {
        title: 'Arms',
        focus: 'Biceps, triceps',
        exercises: [
          { id: 'barbell-curl', sets: 4, reps: '8-12', rest: '60 sec' },
          { id: 'skull-crusher', sets: 4, reps: '8-12', rest: '90 sec' },
          { id: 'hammer-curl', sets: 3, reps: '10-12', rest: '60 sec' },
          { id: 'triceps-pushdown', sets: 3, reps: '12-15', rest: '60 sec' },
          { id: 'incline-dumbbell-curl', sets: 3, reps: '10-12', rest: '60 sec' },
          { id: 'overhead-cable-extension', sets: 3, reps: '12-15', rest: '60 sec' },
        ],
      },
      {
        title: 'Legs',
        focus: 'Quads, hamstrings, calves',
        exercises: [
          { id: 'back-squat', sets: 4, reps: '6-8', rest: '3 min' },
          { id: 'romanian-deadlift', sets: 3, reps: '8-10', rest: '2-3 min' },
          { id: 'leg-press', sets: 3, reps: '10-12', rest: '2 min' },
          { id: 'leg-curl', sets: 3, reps: '12-15', rest: '90 sec' },
          { id: 'standing-calf-raise', sets: 4, reps: '12-15', rest: '60 sec' },
          { id: 'hanging-leg-raise', sets: 3, reps: '10-15', rest: '60 sec' },
        ],
      },
    ],
  },
]

/** The exercise record behind a program row, with the program's sets and reps attached. */
export function resolveExercise(row) {
  const base = EXERCISES[row.id]
  if (!base) return null
  const media = EXERCISE_MEDIA[row.id] || null
  return {
    ...base,
    id: row.id,
    image: exerciseMediaUrl(row.id),
    mediaName: media ? media.name : null,
    sets: row.sets,
    reps: row.reps,
    rest: row.rest,
  }
}

/** One day of a program, with every exercise resolved and empty rows filtered out. */
export function resolveDay(day) {
  return {
    ...day,
    exercises: day.exercises.map(resolveExercise).filter(Boolean),
  }
}

export function programById(id) {
  return PROGRAMS.find((program) => program.id === id) || null
}

export function programTotals(program) {
  const exercises = program.days.reduce((sum, day) => sum + day.exercises.length, 0)
  const sets = program.days.reduce(
    (sum, day) => sum + day.exercises.reduce((daySum, row) => daySum + row.sets, 0),
    0
  )
  return { days: program.days.length, exercises, sets }
}
