import { useState } from 'react'
import ExerciseCard from './ExerciseCard.jsx'
import { newExercise, dayStats, dayStatus } from '../utils/helpers.js'

const REST_IMG = 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1200&q=60'

const STATUS_LABELS = {
  'not-started': 'Not Started',
  'in-progress': 'In Progress',
  'completed': 'Completed',
  rest: 'Rest',
}

export default function DayCard({ day, onUpdateDay, onDeleteDay, onToast }) {
  const [confirmDeleteDay, setConfirmDeleteDay] = useState(false)
  const [focusExerciseId, setFocusExerciseId] = useState(null)
  const stats = dayStats(day)

  const updateDay = (patch) => onUpdateDay({ ...day, ...patch })

  const addExercise = () => {
    const exercise = newExercise()
    updateDay({ exercises: [...day.exercises, exercise] })
    setFocusExerciseId(exercise.id)
    onToast('Exercise added successfully')
  }

  const updateExercise = (id, updated) => {
    updateDay({ exercises: day.exercises.map((ex) => (ex.id === id ? updated : ex)) })
  }

  const deleteExercise = (id) => {
    updateDay({ exercises: day.exercises.filter((ex) => ex.id !== id) })
  }

  return (
    <div>
      <div className="day-header">
        <div style={{ flex: 1, minWidth: 220 }}>
          <input
            className="day-name-input"
            value={day.name}
            onChange={(e) => updateDay({ name: e.target.value })}
            aria-label="Day name"
          />
          <textarea
            className="day-desc-input"
            rows={1}
            placeholder="Description for this day..."
            value={day.description}
            onChange={(e) => updateDay({ description: e.target.value })}
            aria-label="Day description"
          />
          {day.isRest ? (
            <div className="day-meta-row">
              <span><b>Rest day</b> - no training logged, recovery only</span>
            </div>
          ) : (
            <>
              <div className="day-meta-row">
                <span><b>{stats.totalExercises}</b> exercises</span>
                <span><b>{stats.totalSets}</b> sets</span>
                <span><b>{stats.completion}%</b> complete</span>
              </div>
              <div className="progress-bar-track" style={{ maxWidth: 320, marginTop: 6 }}>
                <div className="progress-bar-fill" style={{ width: `${stats.completion}%` }} />
              </div>
            </>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${day.isRest ? 'btn-rest-on' : 'btn-ghost'}`}
            onClick={() => {
              const next = !day.isRest
              updateDay({ isRest: next })
              onToast(next ? 'Day marked as rest' : 'Rest day removed')
            }}
            aria-pressed={day.isRest}
            title={day.isRest ? 'Turn rest day off' : 'Mark this day as a rest day'}
          >
            <i className={`bi ${day.isRest ? 'bi-moon-stars-fill' : 'bi-moon-stars'}`}></i>
            {day.isRest ? 'Rest Day: On' : 'Mark as Rest Day'}
          </button>
          <span className={`status-select status-${dayStatus(day)}`} aria-label="Workout status">{STATUS_LABELS[dayStatus(day)]}</span>
          {confirmDeleteDay ? (
            <>
              <button className="btn btn-sm btn-danger" onClick={() => { onDeleteDay(); onToast('Day deleted') }}>Confirm delete</button>
              <button className="btn btn-sm btn-ghost" onClick={() => setConfirmDeleteDay(false)}>Cancel</button>
            </>
          ) : (
            <button className="btn btn-sm btn-ghost" onClick={() => setConfirmDeleteDay(true)} title="Delete day">
              <i className="bi bi-trash3"></i>
            </button>
          )}
        </div>
      </div>

      {day.isRest ? (
        <div className="rest-card" style={{ '--rest-img': `url(${REST_IMG})` }}>
          <div className="rest-head">
            <i className="bi bi-moon-stars-fill"></i>
            <div>
              <div className="rest-eyebrow">Recovery</div>
              <h4>Rest Day</h4>
            </div>
          </div>
          <ul className="rest-list">
            <li><i className="bi bi-moon"></i><span><b>Sleep</b> 7 to 9 hours - that is when muscle is rebuilt</span></li>
            <li><i className="bi bi-droplet-half"></i><span><b>Water</b> sip through the day, not all at once</span></li>
            <li><i className="bi bi-egg-fried"></i><span><b>Protein</b> keep it high today - repair happens now, not in the gym</span></li>
            <li><i className="bi bi-person-walking"></i><span><b>Light movement</b> a 20 to 30 minute walk, then 5 to 10 minutes of stretching</span></li>
          </ul>
        </div>
      ) : day.exercises.length === 0 ? (
        <div className="empty-state">
          <i className="bi bi-clipboard-x"></i>
          <h4>No Exercises Yet</h4>
          <p>Build your workout by adding your first exercise.</p>
          <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={addExercise}>
            <i className="bi bi-plus-lg"></i> Add Exercise
          </button>
        </div>
      ) : (
        <>
          {day.exercises.map((ex, index) => (
            <ExerciseCard
              key={ex.id}
              exercise={ex}
              number={index + 1}
              autoFocus={ex.id === focusExerciseId}
              onUpdate={(updated) => updateExercise(ex.id, updated)}
              onDelete={() => deleteExercise(ex.id)}
              onToast={onToast}
            />
          ))}
          <button className="btn btn-outline" onClick={addExercise}>
            <i className="bi bi-plus-lg"></i> Add Exercise
          </button>
        </>
      )}
    </div>
  )
}
