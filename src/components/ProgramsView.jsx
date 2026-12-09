import { useMemo, useState } from 'react'
import Modal from './Modal.jsx'
import ExerciseDetails from './ExerciseDetails.jsx'
import { PROGRAMS, programById, programTotals, resolveDay } from '../data/programs.js'
import { planSize } from '../lib/programPlan.js'
import { useT } from '../i18n/index.jsx'
import { dayFocus, dayTitle, localizeRest, programName, sessionMinutes } from '../utils/helpers.js'
import { exerciseCopy } from '../data/exerciseCopy.js'

// The level names double as the filter values and the badge text, so only the
// way they are read is translated: programs.levelBeginner and so on.
const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced']
const levelKey = (level) => `programs.level${level}`

const WEEKDAYS = [
  'program.mon',
  'program.tue',
  'program.wed',
  'program.thu',
  'program.fri',
  'program.sat',
  'program.sun',
]

export default function ProgramsView({ days, appliedProgram, onUseProgram, onLeaveProgram, onToast, onNavigate }) {
  const { t, lang } = useT()
  const [selectedId, setSelectedId] = useState(null)
  const [level, setLevel] = useState('All')
  const [confirming, setConfirming] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [applying, setApplying] = useState(false)
  const [openExercise, setOpenExercise] = useState(null)

  const program = selectedId ? programById(selectedId) : null

  // What the plan already holds for each exercise, so an exercise row can show
  // the last session. Nothing logged means no line at all, never a placeholder.
  const lastByExercise = useMemo(() => {
    const map = {}
    for (const day of days || []) {
      for (const exercise of day.exercises || []) {
        const logged = (exercise.sets || []).filter(
          (set) => String(set.weight || '').trim() !== '' && String(set.reps || '').trim() !== '',
        )
        if (!logged.length) continue
        const weights = logged.map((set) => String(set.weight).trim())
        const reps = logged.map((set) => String(set.reps).trim())
        map[exercise.id] = weights.every((weight) => weight === weights[0])
          ? `${weights[0]} kg x ${reps.join(', ')}`
          : logged.map((set) => `${String(set.weight).trim()} kg x ${String(set.reps).trim()}`).join(', ')
      }
    }
    return map
  }, [days])

  const apply = async (target) => {
    setApplying(true)
    try {
      await onUseProgram(target)
      onToast(t('program.toastApplied', { name: target.name }))
    } catch (error) {
      onToast(t('program.toastApplyFailed', { message: error.message }), 'error')
    } finally {
      setApplying(false)
      setConfirming(false)
    }
  }

  const leave = async () => {
    setLeaving(false)
    try {
      await onLeaveProgram()
      setSelectedId(null)
      onToast(t('program.toastLeft'))
    } catch (error) {
      onToast(t('program.toastLeaveFailed', { message: error.message }), 'error')
    }
  }

  const currentStrip = (which) => (
    <div className="program-current" role="status">
      <i className="bi bi-check-circle-fill"></i>
      <div className="program-current-text">
        <b>{t('programs.following', { name: which.name })}</b> {t('programs.followingNote')}
      </div>
      <div className="program-current-actions">
        <button className="btn btn-sm btn-outline" onClick={() => onNavigate('plan')}>
          {t('programs.openPlan')} <i className="bi bi-arrow-right"></i>
        </button>
        <button className="btn btn-sm btn-ghost" onClick={() => setLeaving(true)}>
          {t('programs.leave')}
        </button>
      </div>
    </div>
  )

  const leaveDialog = leaving && (
    <Modal
      title={t('program.leaveTitle', {
        name: appliedProgram ? programName(appliedProgram, t) : t('program.thisProgram'),
      })}
      message={t('program.leaveMessage', {
        days: planSize(days).days,
        exercises: planSize(days).exercises,
      })}
      confirmLabel={t('program.leaveConfirm')}
      cancelLabel={t('common.cancel')}
      onConfirm={leave}
      onCancel={() => setLeaving(false)}
    />
  )

  if (program) {
    const totals = programTotals(program)
    const week = program.week || []
    const current = planSize(days)
    const hasSomethingToLose = current.exercises > 0
    const isFollowing = appliedProgram?.id === program.id

    return (
      <div>
        <button className="programs-back" onClick={() => setSelectedId(null)}>
          <i className="bi bi-arrow-left"></i> {t('program.back')}
        </button>

        <div className="program-hero">
          <div className="program-hero-main">
            <div className="program-eyebrow">
              {t(levelKey(program.level))} <span className="program-dot">·</span>{' '}
              {t('programs.daysAWeek', { count: totals.days })}
              <span className="program-dot">·</span>{' '}
              {t('program.sessionLength', { session: sessionMinutes(program.session) })}
            </div>
            <h1 className="page-title">{programName(program, t)}</h1>
            <p className="program-hero-copy">{t(`program.copy.${program.id}.tagline`)}</p>
          </div>
          {!isFollowing && (
            <button className="btn btn-primary" onClick={() => setConfirming(true)} disabled={applying}>
              <i className="bi bi-play-fill"></i> {t('program.use')}
            </button>
          )}
        </div>

        <div className="program-explain">
          <div className="program-explain-row">
            <span className="program-explain-label">{t('program.explainSplits')}</span>
            <p>{t(`program.copy.${program.id}.split`)}</p>
          </div>
          <div className="program-explain-row">
            <span className="program-explain-label">{t('program.explainSuits')}</span>
            <p>{t(`program.copy.${program.id}.suits`)}</p>
          </div>
          <div className="program-explain-row">
            <span className="program-explain-label">{t('program.explainSession')}</span>
            <p>{t(`program.copy.${program.id}.sessionLook`)}</p>
          </div>
        </div>

        <div className="program-progression">
          <div className="program-progression-head">
            <i className="bi bi-graph-up-arrow" aria-hidden="true"></i>
            <b>{t('program.progressionTitle')}</b>
          </div>
          <p>{t('program.progressionText')}</p>
          <p className="program-progression-deload">{t('program.deloadText')}</p>
        </div>

        {isFollowing && currentStrip(program)}

        <div className="week-ribbon" aria-label={t('program.weekAria')}>
          {WEEKDAYS.map((dayKey, index) => {
            const dayNumber = week[index] || 0
            const day = dayNumber ? program.days[dayNumber - 1] : null
            return (
              <div key={dayKey} className={`week-cell ${day ? 'is-training' : 'is-rest'}`}>
                <span className="week-cell-day">{t(dayKey)}</span>
                <span className="week-cell-title">{day ? dayTitle(day.title, t) : t('program.rest')}</span>
                <span className="week-cell-note">
                  {day
                    ? t('programs.exercisesCount', { count: day.exercises.length })
                    : t('program.recovery')}
                </span>
              </div>
            )
          })}
        </div>

        <div className="program-totals">
          <span><b>{totals.days}</b> {t('program.totalDays')}</span>
          <span><b>{totals.exercises}</b> {t('program.totalExercises')}</span>
          <span><b>{totals.sets}</b> {t('program.totalSets')}</span>
        </div>

        <div className="program-days">
          {program.days.map((rawDay, dayIndex) => {
            const day = resolveDay(rawDay)
            const daySets = day.exercises.reduce((sum, ex) => sum + ex.sets, 0)
            return (
              <article className="program-day" key={day.title}>
                <header className="program-day-head">
                  <span className="program-day-index">{t('program.dayBadge', { number: dayIndex + 1 })}</span>
                  <div>
                    <h3>{dayTitle(day.title, t)}</h3>
                    <p>{dayFocus(day.focus, t)}</p>
                  </div>
                  <span className="program-day-meta">
                    {t('program.dayMeta', { exercises: day.exercises.length, sets: daySets })}
                  </span>
                </header>

                <div className="program-warmup">
                  <i className="bi bi-activity" aria-hidden="true"></i>
                  <div>
                    <p><b>{t('program.warmupTitle')}</b> {t('program.warmupText')}</p>
                    <p><b>{t('program.safetiesTitle')}</b> {t('program.safetiesText')}</p>
                  </div>
                </div>

                <ul className="program-ex-list">
                  {day.exercises.map((exercise, exerciseIndex) => (
                    <li key={`${day.title}-${exercise.id}`}>
                      <button
                        className="program-ex-row"
                        onClick={() => setOpenExercise({ exercise, dayTitle: dayTitle(day.title, t) })}
                      >
                        <span className="program-ex-number">{exerciseIndex + 1}</span>
                        <span className="program-ex-main">
                          <span className="program-ex-name">{exerciseCopy(exercise, lang).name}</span>
                          <span className="program-ex-muscles">{exerciseCopy(exercise, lang).muscles}</span>
                          {lastByExercise[exercise.id] && (
                            <span className="program-ex-last">
                              {t('program.lastLabel')}{' '}
                              <span className="ltr-num">{lastByExercise[exercise.id]}</span>
                            </span>
                          )}
                        </span>
                        <span className="program-ex-dose">
                          <span className="program-ex-dose-main">
                            <span className="ltr-num">
                              {exercise.sets} <span className="program-ex-times">x</span> {exercise.reps}
                            </span>
                          </span>
                          <span className="program-ex-dose-sub">{t('program.doseRest', { rest: localizeRest(exercise.rest, t) })}</span>
                        </span>
                        <i className="bi bi-info-circle program-ex-info" aria-hidden="true"></i>
                      </button>
                    </li>
                  ))}
                </ul>
              </article>
            )
          })}
        </div>

        <div className="program-foot">
          <p>{t('program.tapHint')}</p>
          {!isFollowing && (
            <button className="btn btn-primary" onClick={() => setConfirming(true)} disabled={applying}>
              <i className="bi bi-play-fill"></i> {t('program.use')}
            </button>
          )}
        </div>

        {confirming && (
          <Modal
            title={hasSomethingToLose ? t('program.replaceTitle') : t('program.startTitle')}
            message={
              hasSomethingToLose
                ? t('program.replaceMessage', {
                    days: current.days,
                    exercises: current.exercises,
                    name: program.name,
                  })
                : t('program.startMessage', {
                    name: program.name,
                    days: totals.days,
                    exercises: totals.exercises,
                  })
            }
            confirmLabel={hasSomethingToLose ? t('program.replaceConfirm') : t('program.startConfirm')}
            cancelLabel={t('common.cancel')}
            danger={hasSomethingToLose}
            onConfirm={() => apply(program)}
            onCancel={() => setConfirming(false)}
          />
        )}

        {openExercise && (
          <ExerciseDetails
            exercise={openExercise.exercise}
            dayTitle={openExercise.dayTitle}
            programName={programName(program, t)}
            onClose={() => setOpenExercise(null)}
          />
        )}

        {leaveDialog}
      </div>
    )
  }

  const visible = level === 'All' ? PROGRAMS : PROGRAMS.filter((item) => item.level === level)

  return (
    <div>
      <h1 className="page-title">{t('programs.title')}</h1>
      <p className="page-subtitle">{t('programs.subtitle')}</p>

      {appliedProgram && currentStrip(appliedProgram)}

      <div className="filter-chips">
        {LEVELS.map((item) => (
          <button
            key={item}
            className={`chip ${level === item ? 'active' : ''}`}
            onClick={() => setLevel(item)}
          >
            {t(levelKey(item))}
          </button>
        ))}
      </div>

      <div className="programs-grid">
        {visible.map((item) => {
          const totals = programTotals(item)
          const isFollowing = appliedProgram?.id === item.id
          return (
            <button
              className={`program-card ${isFollowing ? 'is-current' : ''}`}
              key={item.id}
              onClick={() => setSelectedId(item.id)}
            >
              <div className="program-card-top">
                <span className="program-monogram">{item.short}</span>
                <span className="program-badges">
                  {isFollowing && <span className="program-level level-current">{t('programs.followingBadge')}</span>}
                  <span className={`program-level level-${item.level.toLowerCase()}`}>{t(levelKey(item.level))}</span>
                </span>
              </div>
              <h3>{programName(item, t)}</h3>
              <p className="program-card-tagline">{t(`program.copy.${item.id}.tagline`)}</p>
              <p className="program-card-suits">
                <i className="bi bi-person-check"></i> {t(`program.copy.${item.id}.suitsShort`)}
              </p>
              <div className="program-facts">
                <span><i className="bi bi-calendar-week"></i> {t('programs.daysAWeek', { count: totals.days })}</span>
                <span><i className="bi bi-clock"></i> <span className="ltr-num">{sessionMinutes(item.session)}</span> {t('program.sessionUnit')}</span>
                <span><i className="bi bi-list-check"></i> {t('programs.exercisesCount', { count: totals.exercises })}</span>
              </div>
              <span className="program-card-open">
                {t('programs.seeWeek')} <i className="bi bi-arrow-right"></i>
              </span>
            </button>
          )
        })}
      </div>

      {leaveDialog}
    </div>
  )
}
