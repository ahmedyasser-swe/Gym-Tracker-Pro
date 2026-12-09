import { useT } from '../i18n/index.jsx'

/**
 * The one control that opens an exercise's how-to sheet: the animation, the
 * steps and the cue. It is used on every row an exercise appears on, so the
 * route to the movement is the same everywhere. It stays visible at phone
 * width on purpose - the row itself is tappable too, but a row with no visible
 * control reads as plain text, and that is what hid the sheet before.
 */
export default function HowToButton({ onClick, className = '' }) {
  const { t } = useT()
  const label = t('exercise.openHowTo')
  return (
    <button
      type="button"
      className={`howto-btn ${className}`.trim()}
      onClick={(event) => {
        event.stopPropagation()
        onClick()
      }}
      aria-label={label}
      title={label}
    >
      <i className="bi bi-play-fill" aria-hidden="true"></i>
    </button>
  )
}
