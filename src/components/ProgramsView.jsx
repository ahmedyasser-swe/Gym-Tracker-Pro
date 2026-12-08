import { useState } from 'react'
import Modal from './Modal.jsx'
import ExerciseDetails from './ExerciseDetails.jsx'
import { PROGRAMS, programById, programTotals, resolveDay } from '../data/programs.js'
import { planSize } from '../lib/programPlan.js'

const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced']
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function ProgramsView({ days, appliedProgram, onUseProgram, onLeaveProgram, onToast, onNavigate }) {
  const [selectedId, setSelectedId] = useState(null)
  const [level, setLevel] = useState('All')
  const [confirming, setConfirming] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [applying, setApplying] = useState(false)
  const [openExercise, setOpenExercise] = useState(null)

  const program = selectedId ? programById(selectedId) : null

  const apply = async (target) => {
    setApplying(true)
    try {
      await onUseProgram(target)
      onToast(`${target.name} is now your plan`)
    } catch (error) {
      onToast(`Could not start that program: ${error.message}`, 'error')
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
      onToast('You left the program - your plan is back to the seven empty days')
    } catch (error) {
      onToast(`Could not leave the program: ${error.message}`, 'error')
    }
  }

  const currentStrip = (which) => (
    <div className="program-current" role="status">
      <i className="bi bi-check-circle-fill"></i>
      <div className="program-current-text">
        <b>You are following {which.name}.</b> Its week is in your Workout Plan.
      </div>
      <div className="program-current-actions">
        <button className="btn btn-sm btn-outline" onClick={() => onNavigate('plan')}>
          Open my plan <i className="bi bi-arrow-right"></i>
        </button>
        <button className="btn btn-sm btn-ghost" onClick={() => setLeaving(true)}>
          Leave program
        </button>
      </div>
    </div>
  )

  const leaveDialog = leaving && (
    <Modal
      title={`Leave ${appliedProgram ? appliedProgram.name : 'this program'}?`}
      message={`This deletes the ${planSize(days).days} days and ${planSize(days).exercises} exercises in your plan, including any weights you have logged, and puts back the seven empty days. It cannot be undone.`}
      confirmLabel="Leave program"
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
          <i className="bi bi-arrow-left"></i> All programs
        </button>

        <div className="program-hero">
          <div className="program-hero-main">
            <div className="program-eyebrow">
              {program.level} <span className="program-dot">·</span> {totals.days} days a week
              <span className="program-dot">·</span> {program.session} a session
            </div>
            <h1 className="page-title">{program.name}</h1>
            <p className="program-hero-copy">{program.tagline}</p>
          </div>
          {!isFollowing && (
            <button className="btn btn-primary" onClick={() => setConfirming(true)} disabled={applying}>
              <i className="bi bi-play-fill"></i> Use this program
            </button>
          )}
        </div>

        <div className="program-explain">
          <div className="program-explain-row">
            <span className="program-explain-label">What it splits</span>
            <p>{program.split}</p>
          </div>
          <div className="program-explain-row">
            <span className="program-explain-label">Who it suits</span>
            <p>{program.suits}</p>
          </div>
          <div className="program-explain-row">
            <span className="program-explain-label">A session looks like</span>
            <p>{program.sessionLook}</p>
          </div>
        </div>

        {isFollowing && currentStrip(program)}

        <div className="week-ribbon" aria-label="The training week">
          {WEEKDAYS.map((label, index) => {
            const dayNumber = week[index] || 0
            const day = dayNumber ? program.days[dayNumber - 1] : null
            return (
              <div key={label} className={`week-cell ${day ? 'is-training' : 'is-rest'}`}>
                <span className="week-cell-day">{label}</span>
                <span className="week-cell-title">{day ? day.title : 'Rest'}</span>
                <span className="week-cell-note">
                  {day ? `${day.exercises.length} exercises` : 'Recovery'}
                </span>
              </div>
            )
          })}
        </div>

        <div className="program-totals">
          <span><b>{totals.days}</b> training days</span>
          <span><b>{totals.exercises}</b> exercises</span>
          <span><b>{totals.sets}</b> sets in the week</span>
        </div>

        <div className="program-days">
          {program.days.map((rawDay, dayIndex) => {
            const day = resolveDay(rawDay)
            const daySets = day.exercises.reduce((sum, ex) => sum + ex.sets, 0)
            return (
              <article className="program-day" key={day.title}>
                <header className="program-day-head">
                  <span className="program-day-index">Day {dayIndex + 1}</span>
                  <div>
                    <h3>{day.title}</h3>
                    <p>{day.focus}</p>
                  </div>
                  <span className="program-day-meta">{day.exercises.length} exercises · {daySets} sets</span>
                </header>

                <ul className="program-ex-list">
                  {day.exercises.map((exercise, exerciseIndex) => (
                    <li key={`${day.title}-${exercise.id}`}>
                      <button
                        className="program-ex-row"
                        onClick={() => setOpenExercise({ exercise, dayTitle: day.title })}
                      >
                        <span className="program-ex-number">{exerciseIndex + 1}</span>
                        <span className="program-ex-main">
                          <span className="program-ex-name">{exercise.name}</span>
                          <span className="program-ex-muscles">{exercise.muscles}</span>
                        </span>
                        <span className="program-ex-dose">
                          <span className="program-ex-dose-main">
                            {exercise.sets} <span className="program-ex-times">x</span> {exercise.reps}
                          </span>
                          <span className="program-ex-dose-sub">{exercise.rest} rest</span>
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
          <p>Tap any exercise to see how it is done.</p>
          {!isFollowing && (
            <button className="btn btn-primary" onClick={() => setConfirming(true)} disabled={applying}>
              <i className="bi bi-play-fill"></i> Use this program
            </button>
          )}
        </div>

        {confirming && (
          <Modal
            title={hasSomethingToLose ? 'Replace your current plan?' : 'Start this program?'}
            message={
              hasSomethingToLose
                ? `This deletes the ${current.days} days and ${current.exercises} exercises in your plan, including any weights you have logged, and puts ${program.name} in their place. It cannot be undone.`
                : `This puts ${program.name} in your plan: ${totals.days} training days and ${totals.exercises} exercises, ready to log. You can change any day afterwards.`
            }
            confirmLabel={hasSomethingToLose ? 'Replace my plan' : 'Start this program'}
            danger={hasSomethingToLose}
            onConfirm={() => apply(program)}
            onCancel={() => setConfirming(false)}
          />
        )}

        {openExercise && (
          <ExerciseDetails
            exercise={openExercise.exercise}
            dayTitle={openExercise.dayTitle}
            programName={program.name}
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
      <h1 className="page-title">Training Programs</h1>
      <p className="page-subtitle">
        Ready-made programs for every level. Pick one, and the whole week is written for you.
      </p>

      {appliedProgram && currentStrip(appliedProgram)}

      <div className="filter-chips">
        {LEVELS.map((item) => (
          <button
            key={item}
            className={`chip ${level === item ? 'active' : ''}`}
            onClick={() => setLevel(item)}
          >
            {item}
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
                  {isFollowing && <span className="program-level level-current">Following</span>}
                  <span className={`program-level level-${item.level.toLowerCase()}`}>{item.level}</span>
                </span>
              </div>
              <h3>{item.name}</h3>
              <p className="program-card-tagline">{item.tagline}</p>
              <p className="program-card-suits">
                <i className="bi bi-person-check"></i> {item.suitsShort}
              </p>
              <div className="program-facts">
                <span><i className="bi bi-calendar-week"></i> {totals.days} days a week</span>
                <span><i className="bi bi-clock"></i> {item.session}</span>
                <span><i className="bi bi-list-check"></i> {totals.exercises} exercises</span>
              </div>
              <span className="program-card-open">
                See the week <i className="bi bi-arrow-right"></i>
              </span>
            </button>
          )
        })}
      </div>

      {leaveDialog}
    </div>
  )
}
