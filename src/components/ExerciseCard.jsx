import { useMemo, useState } from 'react'
import SetRow from './SetRow.jsx'
import HowToButton from './HowToButton.jsx'
import ExerciseDetails from './ExerciseDetails.jsx'
import { catalogueByName } from '../data/programs.js'
import { newSet, readDose } from '../utils/helpers.js'
import { useT } from '../i18n/index.jsx'

export default function ExerciseCard({ exercise, number, autoFocus, onUpdate, onDelete, onToast, locked = false, dayName = '' }) {
  const { t } = useT()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [openHowTo, setOpenHowTo] = useState(false)

  // The sheet needs the catalogue record, not this stored row: the animation
  // and the steps live there. A movement the catalogue does not know gets no
  // control at all rather than one that opens an empty sheet.
  const howToExercise = useMemo(() => {
    const match = catalogueByName(exercise.name)
    if (!match) return null
    const dose = readDose(exercise)
    return { ...match, sets: dose.sets, reps: dose.reps, rest: dose.rest }
  }, [exercise])

  const update = (patch) => onUpdate({ ...exercise, ...patch })

  const addSet = () => {
    const sets = [...exercise.sets, newSet(exercise.sets.length)]
    update({ sets })
    onToast(t('exercise.setAdded'))
  }

  const updateSet = (id, newValues) => {
    update({ sets: exercise.sets.map((s) => (s.id === id ? newValues : s)) })
  }

  const removeSet = (id) => {
    update({ sets: exercise.sets.filter((s) => s.id !== id).map((s, i) => ({ ...s, index: i })) })
  }

  const toggleComplete = () => update({ completed: !exercise.completed })

  const setCount = exercise.sets.length === 1
    ? t('exercise.setCountOne')
    : t('exercise.setCount', { count: exercise.sets.length })

  return (
    <div className="exercise-card">
      <div className="exercise-head">
        <div className="exercise-title-row">
          <span className="exercise-number">{number}</span>
          <input
            className={`exercise-name-input ${exercise.completed ? 'done-text' : ''}`}
            autoFocus={autoFocus}
            value={exercise.name}
            onChange={(e) => update({ name: e.target.value })}
            aria-label={t('exercise.nameAria')}
            placeholder={t('exercise.namePlaceholder')}
          />
          {howToExercise && <HowToButton onClick={() => setOpenHowTo(true)} />}
          <button
            className={`exercise-check ${exercise.completed ? 'done' : ''}`}
            onClick={toggleComplete}
            aria-label={exercise.completed ? t('exercise.markIncomplete') : t('exercise.markComplete')}
            title={exercise.completed ? t('exercise.completed') : t('exercise.markComplete')}
          >
            <i className="bi bi-check-lg"></i>
          </button>
        </div>
        {!locked && (confirmDelete ? (
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn btn-sm btn-danger" onClick={() => { onDelete(); onToast(t('exercise.deleted')) }}>{t('exercise.confirm')}</button>
            <button className="btn btn-sm btn-ghost" onClick={() => setConfirmDelete(false)}>{t('day.cancel')}</button>
          </div>
        ) : (
          <button className="btn btn-icon btn-ghost" onClick={() => setConfirmDelete(true)} aria-label={t('exercise.delete')} title={t('exercise.delete')}>
            <i className="bi bi-trash3"></i>
          </button>
        ))}
      </div>

      <textarea
        className="exercise-desc-input"
        rows={1}
        placeholder={t('exercise.descPlaceholder')}
        value={exercise.description}
        onChange={(e) => update({ description: e.target.value })}
        aria-label={t('exercise.descAria')}
      />

      {exercise.sets.length > 0 && <div className="sets-label">{t('exercise.setsLabel')}</div>}

      {exercise.sets.map((set, i) => (
        <SetRow
          key={set.id}
          set={set}
          index={i}
          onChange={(v) => updateSet(set.id, v)}
          onRemove={() => removeSet(set.id)}
        />
      ))}

      <div className="exercise-footer">
        {!locked && (
          <button className="btn btn-sm btn-outline" onClick={addSet}>
            <i className="bi bi-plus-lg"></i> {t('exercise.addSet')}
          </button>
        )}
        <span style={{ color: 'var(--text-dim)', fontSize: 12 }}>{setCount}</span>
      </div>

      {openHowTo && howToExercise && (
        <ExerciseDetails
          exercise={howToExercise}
          dayTitle={dayName}
          programName=""
          onClose={() => setOpenHowTo(false)}
        />
      )}
    </div>
  )
}
