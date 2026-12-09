import { useState } from 'react'
import ExerciseCard from './ExerciseCard.jsx'
import { newExercise, dayStats, dayStatus } from '../utils/helpers.js'
import { useT } from '../i18n/index.jsx'

const REST_IMG = '/rest-bg-desktop.jpg'
const REST_IMG_PHONE = '/rest-bg-phone.jpg'

const STATUS_KEYS = {
  'not-started': 'day.statusNotStarted',
  'in-progress': 'day.statusInProgress',
  'completed': 'day.statusCompleted',
  rest: 'day.statusRest',
}

const REST_TIPS = [
  { icon: 'bi-moon', titleKey: 'day.restSleepTitle', bodyKey: 'day.restSleep' },
  { icon: 'bi-droplet-half', titleKey: 'day.restWaterTitle', bodyKey: 'day.restWater' },
  { icon: 'bi-egg-fried', titleKey: 'day.restProteinTitle', bodyKey: 'day.restProtein' },
  { icon: 'bi-cup-hot', titleKey: 'day.restMealTitle', bodyKey: 'day.restMeal' },
  { icon: 'bi-arrows-expand', titleKey: 'day.restMobilityTitle', bodyKey: 'day.restMobility' },
  { icon: 'bi-person-walking', titleKey: 'day.restLightTitle', bodyKey: 'day.restLight' },
  { icon: 'bi-brightness-high', titleKey: 'day.restDaylightTitle', bodyKey: 'day.restDaylight' },
]

export default function DayCard({ day, onUpdateDay, onDeleteDay, onToast, locked = false }) {
  const { t } = useT()
  const [confirmDeleteDay, setConfirmDeleteDay] = useState(false)
  const [focusExerciseId, setFocusExerciseId] = useState(null)
  const stats = dayStats(day)
  const hasExercises = day.exercises.length > 0

  const updateDay = (patch) => onUpdateDay({ ...day, ...patch })

  const addExercise = () => {
    const exercise = newExercise()
    updateDay({ exercises: [...day.exercises, exercise] })
    setFocusExerciseId(exercise.id)
    onToast(t('day.exerciseAdded'))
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
            aria-label={t('day.nameAria')}
          />
          <textarea
            className="day-desc-input"
            rows={1}
            placeholder={t('day.descPlaceholder')}
            value={day.description}
            onChange={(e) => updateDay({ description: e.target.value })}
            aria-label={t('day.nameAria')}
          />
          {day.isRest ? (
            <div className="day-meta-row">
              <span><b>{t('day.restDay')}</b> - {t('day.restMeta')}</span>
            </div>
          ) : (
            <>
              <div className="day-meta-row">
                <span><b>{stats.totalExercises}</b> {t('day.exercisesCount', { count: '' }).trim()}</span>
                <span><b>{stats.totalSets}</b> {t('day.setsCount', { count: '' }).trim()}</span>
                <span><b>{stats.completion}%</b> {t('day.completePct', { value: '' }).trim()}</span>
              </div>
              <div className="progress-bar-track" style={{ maxWidth: 320, marginTop: 6 }}>
                <div className="progress-bar-fill" style={{ width: `${stats.completion}%` }} />
              </div>
            </>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          {/* The rest choice only exists while the day is empty. Once exercises are
              logged the choice is made; a rest day keeps the switch so it can be undone.
              A day of a ready-made split is what it is, so the switch is not offered there. */}
          {!locked && (!hasExercises || day.isRest) && (
            <button
              type="button"
              role="switch"
              aria-checked={day.isRest}
              className={`rest-switch ${day.isRest ? 'is-on' : 'is-off'}`}
              onClick={() => {
                const next = !day.isRest
                updateDay({ isRest: next })
                onToast(next ? t('day.markedRest') : t('day.restRemoved'))
              }}
              title={day.isRest ? t('day.unmarkRest') : t('day.markRest')}
            >
              <span className="rest-switch-track"><span className="rest-switch-knob" /></span>
              <i className={`bi ${day.isRest ? 'bi-moon-stars-fill' : 'bi-moon-stars'}`}></i>
              <span className="rest-switch-label">{t('day.restDay')}</span>
            </button>
          )}
          <span className={`status-select status-${dayStatus(day)}`} aria-label={t('day.workoutStatus')}>{t(STATUS_KEYS[dayStatus(day)])}</span>
          {!locked && (confirmDeleteDay ? (
            <>
              <button className="btn btn-sm btn-danger" onClick={() => { onDeleteDay(); onToast(t('day.deleted')) }}>{t('day.confirmDelete')}</button>
              <button className="btn btn-sm btn-ghost" onClick={() => setConfirmDeleteDay(false)}>{t('day.cancel')}</button>
            </>
          ) : (
            <button className="btn btn-sm btn-ghost" onClick={() => setConfirmDeleteDay(true)} title={t('day.deleteDay')}>
              <i className="bi bi-trash3"></i>
            </button>
          ))}
        </div>
      </div>

      {day.isRest ? (
        <div className="rest-card" style={{ '--rest-img': `url(${REST_IMG})`, '--rest-img-phone': `url(${REST_IMG_PHONE})` }}>
          <div className="rest-banner">
            <div className="rest-eyebrow">{t('day.recovery')}</div>
            <h4>{t('day.restDay')}</h4>
            <p className="rest-lead">{t('day.restLead')}</p>
          </div>
          <ul className="rest-list">
            {REST_TIPS.map((tip) => (
              <li key={tip.icon}>
                <i className={`bi ${tip.icon}`}></i>
                <span><b>{t(tip.titleKey)}</b> {t(tip.bodyKey)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : day.exercises.length === 0 ? (
        <div className="empty-state">
          <i className="bi bi-clipboard-x"></i>
          <h4>{t('day.emptyExercisesTitle')}</h4>
          <p>{t('day.emptyExercisesBody')}</p>
          {!locked && (
            <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={addExercise}>
              <i className="bi bi-plus-lg"></i> {t('day.addExercise')}
            </button>
          )}
        </div>
      ) : (
        <>
          {day.exercises.map((ex, index) => (
            <ExerciseCard
              key={ex.id}
              exercise={ex}
              number={index + 1}
              locked={locked}
              dayName={day.name}
              autoFocus={ex.id === focusExerciseId}
              onUpdate={(updated) => updateExercise(ex.id, updated)}
              onDelete={() => deleteExercise(ex.id)}
              onToast={onToast}
            />
          ))}
          {!locked && (
            <button className="btn btn-outline" onClick={addExercise}>
              <i className="bi bi-plus-lg"></i> {t('day.addExercise')}
            </button>
          )}
        </>
      )}
    </div>
  )
}
