import { useEffect, useState } from 'react'

/**
 * The details sheet for one exercise: the movement animation, the sets and reps
 * this program asks for, a short explanation of how to do it, and a cue.
 *
 * The animation is an animated WebP from the Open Exercises Dataset (see
 * data/exerciseMedia.js). If the file cannot load, or a movement has no record
 * in that dataset, the same box shows a placeholder instead of an empty frame.
 */
export default function ExerciseDetails({ exercise, programName, dayTitle, onClose }) {
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    setImageFailed(false)
  }, [exercise?.id])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  if (!exercise) return null

  const showImage = Boolean(exercise.image) && !imageFailed
  // "Barbell Bench Press" is the same movement as "Bench Press", so the note only
  // appears when the dataset is showing something genuinely named differently.
  const normalise = (text) => String(text || '').toLowerCase().replace(/[^a-z0-9]/g, '')
  const shownAs =
    exercise.mediaName && !normalise(exercise.mediaName).includes(normalise(exercise.name))
      ? exercise.mediaName
      : null

  return (
    <div className="modal-overlay ex-detail-overlay" onClick={onClose}>
      <div
        className="ex-detail"
        dir="ltr"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ex-detail-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="ex-detail-close" onClick={onClose} aria-label="Close exercise details">
          <i className="bi bi-x-lg"></i>
        </button>

        {showImage ? (
          <figure className="ex-figure">
            <div className="ex-figure-frame">
              <img
                src={exercise.image}
                alt={exercise.imageAlt || `Animation of ${exercise.name}`}
                onError={() => setImageFailed(true)}
              />
            </div>
            {shownAs && <figcaption className="ex-figure-caption">Shown as {shownAs}</figcaption>}
          </figure>
        ) : (
          <div className="ex-figure ex-figure-empty" data-slot="exercise-image">
            <div className="ex-figure-mark">
              <i className="bi bi-person-arms-up"></i>
            </div>
            <div className="ex-figure-text">
              <span className="ex-figure-name">{exercise.name}</span>
              <span className="ex-figure-note">No animation for this one yet</span>
            </div>
          </div>
        )}

        <div className="ex-detail-body">
          <div className="ex-detail-eyebrow">
            {exercise.muscles}
            <span className="ex-detail-dot">·</span>
            {exercise.equipment}
          </div>
          <h3 id="ex-detail-title">{exercise.name}</h3>

          <div className="ex-dose">
            <div className="ex-dose-item">
              <span className="ex-dose-value">{exercise.sets}</span>
              <span className="ex-dose-label">Sets</span>
            </div>
            <div className="ex-dose-item">
              <span className="ex-dose-value">{exercise.reps}</span>
              <span className="ex-dose-label">Reps</span>
            </div>
            <div className="ex-dose-item">
              <span className="ex-dose-value">{exercise.rest}</span>
              <span className="ex-dose-label">Rest</span>
            </div>
          </div>

          <h4 className="ex-section-title">How to do it</h4>
          <ol className="ex-steps">
            {exercise.howto.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>

          <div className="ex-cue">
            <i className="bi bi-lightbulb-fill"></i>
            <p>{exercise.cue}</p>
          </div>

          <p className="ex-detail-source">
            {dayTitle} · {programName}
          </p>
        </div>
      </div>
    </div>
  )
}
