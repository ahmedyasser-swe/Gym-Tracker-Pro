import { useT } from '../i18n/index.jsx'

export default function SetRow({ set, index, onChange, onRemove }) {
  const { t } = useT()

  const handleWeight = (e) => {
    const v = e.target.value
    if (v === '' || /^\d*\.?\d*$/.test(v)) onChange({ ...set, weight: v })
  }
  const handleReps = (e) => {
    const v = e.target.value
    if (v === '' || /^\d*$/.test(v)) onChange({ ...set, reps: v })
  }

  return (
    <div className="set-row">
      <div className="set-index">{index + 1}</div>
      <div className="set-field">
        <label>{t('set.kg')}</label>
        <input
          className="set-input"
          type="text"
          inputMode="decimal"
          placeholder="0"
          value={set.weight}
          onChange={handleWeight}
          aria-label={t('set.weightAria', { n: index + 1 })}
        />
      </div>
      <div className="set-field">
        <label>{t('set.reps')}</label>
        <input
          className="set-input"
          type="text"
          inputMode="numeric"
          placeholder="0"
          value={set.reps}
          onChange={handleReps}
          aria-label={t('set.repsAria', { n: index + 1 })}
        />
      </div>
      <button className="set-remove" onClick={onRemove} aria-label={t('set.deleteAria', { n: index + 1 })} title={t('set.deleteTitle')}>
        <i className="bi bi-x-lg"></i>
      </button>
    </div>
  )
}
