import { useEffect, useState } from 'react'
import { useT } from '../i18n/index.jsx'
import { localizeRest } from '../utils/helpers.js'
import { exerciseCopy } from '../data/exerciseCopy.js'
import { warmAnimation } from '../lib/animationCache.js'

/**
 * The details sheet for one exercise: the movement animation, the sets and reps
 * this program asks for, a short explanation of how to do it, and a cue.
 *
 * The animation is an animated WebP from the Open Exercises Dataset (see
 * data/exerciseMedia.js). If the file cannot load, or a movement has no record
 * in that dataset, the same box shows a placeholder instead of an empty frame.
 *
 * The name, muscle line, steps and cue come from the exercise catalogue, which
 * carries an Arabic reading in data/exerciseCopy.ar.js, so the whole sheet
 * follows the app's direction and language.
 */
export default function ExerciseDetails({ exercise, programName, dayTitle, onClose }) {
  const { t, dir, lang } = useT()
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    setImageFailed(false)
  }, [exercise?.id])

  // The first time a movement is opened, its animation is put on the device so
  // it plays again with no connection. This runs alongside the image load and
  // never blocks the sheet from opening.
  useEffect(() => {
    warmAnimation(exercise?.image)
  }, [exercise?.image])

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
  const copy = exerciseCopy(exercise, lang)

  // A plan row keeps its sets as the actual set records; a program row keeps the
  // number. Both open this sheet, so the count is read either way.
  const setCount = Array.isArray(exercise.sets) ? exercise.sets.length : exercise.sets
  const showImage = Boolean(exercise.image) && !imageFailed
  // "Barbell Bench Press" is the same movement as "Bench Press", so the note only
  // appears when the dataset is showing something genuinely named differently.
  const normalise = (text) => String(text || '').toLowerCase().replace(/[^a-z0-9]/g, '')
  const shownAs =
    lang !== 'ar' && exercise.mediaName && !normalise(exercise.mediaName).includes(normalise(exercise.name))
      ? exercise.mediaName
      : null

  return (
    <div className="modal-overlay ex-detail-overlay" onClick={onClose}>
      <div
        className="ex-detail"
        dir={dir}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ex-detail-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="ex-detail-close" onClick={onClose} aria-label={t('exercise.closeDetails')}>
          <i className="bi bi-x-lg"></i>
        </button>

        {showImage ? (
          <figure className="ex-figure">
            <div className="ex-figure-frame">
              <img
                src={exercise.image}
                alt={copy.imageAlt || t('exercise.imageAlt', { name: copy.name })}
                onError={() => setImageFailed(true)}
              />
            </div>
            {shownAs && <figcaption className="ex-figure-caption">{t('exercise.shownAs', { name: shownAs })}</figcaption>}
          </figure>
        ) : (
          <div className="ex-figure ex-figure-empty" data-slot="exercise-image">
            <div className="ex-figure-mark">
              <i className="bi bi-person-arms-up"></i>
            </div>
            <div className="ex-figure-text">
              <span className="ex-figure-name">{copy.name}</span>
              <span className="ex-figure-note">{t('exercise.noAnimation')}</span>
            </div>
          </div>
        )}

        <div className="ex-detail-body">
          <div className="ex-detail-eyebrow">
            {copy.muscles}
            <span className="ex-detail-dot">·</span>
            {copy.equipment}
          </div>
          <h3 id="ex-detail-title">{copy.name}</h3>

          <div className="ex-dose" dir={dir}>
            <div className="ex-dose-item">
              <span className="ex-dose-value">{setCount}</span>
              <span className="ex-dose-label">{t('exercise.detailSets')}</span>
            </div>
            {exercise.reps && (
              <div className="ex-dose-item">
                <span className="ex-dose-value">{exercise.reps}</span>
                <span className="ex-dose-label">{t('exercise.detailReps')}</span>
              </div>
            )}
            {exercise.rest && (
              <div className="ex-dose-item">
                <span className="ex-dose-value">{localizeRest(exercise.rest, t)}</span>
                <span className="ex-dose-label">{t('exercise.detailRest')}</span>
              </div>
            )}
          </div>

          <h4 className="ex-section-title">{t('exercise.howto')}</h4>
          <ol className="ex-steps">
            {copy.howto.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>

          <div className="ex-cue">
            <i className="bi bi-lightbulb-fill"></i>
            <p>{copy.cue}</p>
          </div>

          {(dayTitle || programName) && (
            <p className="ex-detail-source">
              {[dayTitle, programName].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
