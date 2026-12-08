import { useEffect } from 'react'

/**
 * The details sheet for one exercise: the movement picture, a short explanation
 * of how to do it, and the sets and reps this program asks for.
 *
 * The picture is a placeholder until phase two lands. When an exercise record
 * carries an `image` path the same box renders the photo instead, so nothing
 * else on this screen has to change.
 */
export default function ExerciseDetails({ exercise, programName, dayTitle, onClose }) {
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

  return (
    <div className="modal-overlay ex-detail-overlay" onClick={onClose}>
      <div
        className="ex-detail"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ex-detail-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="ex-detail-close" onClick={onClose} aria-label="Close exercise details">
          <i className="bi bi-x-lg"></i>
        </button>

        {exercise.image ? (
          <figure className="ex-figure">
            <img src={exercise.image} alt={exercise.imageAlt || exercise.name} loading="lazy" />
          </figure>
        ) : (
          <div className="ex-figure ex-figure-empty" data-slot="exercise-image">
            <div className="ex-figure-mark">
              <i className="bi bi-person-arms-up"></i>
            </div>
            <div className="ex-figure-text">
              <span className="ex-figure-name">{exercise.name}</span>
              <span className="ex-figure-note">Movement photo coming soon</span>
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
