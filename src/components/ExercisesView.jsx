import { useState, useMemo } from 'react'
import { useT } from '../i18n/index.jsx'
import HowToButton from './HowToButton.jsx'
import ExerciseDetails from './ExerciseDetails.jsx'
import { catalogueByName } from '../data/programs.js'
import { readDose } from '../utils/helpers.js'

export default function ExercisesView({ days, onNavigate, setActiveDayId }) {
  const { t, dayLabel } = useT()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all') // all | completed | pending
  const [openHowTo, setOpenHowTo] = useState(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const rows = []
    days.forEach((day) => {
      if (day.isRest) return
      day.exercises.forEach((ex) => {
        if (q && !ex.name.toLowerCase().includes(q) && !ex.description.toLowerCase().includes(q)) return
        if (filter === 'completed' && !ex.completed) return
        if (filter === 'pending' && ex.completed) return
        rows.push({ day, ex })
      })
    })
    return rows
  }, [days, query, filter])

  // The same sheet as the split and the plan: the catalogue record plus the
  // dose this plan asks for. No record means no control, never an empty one.
  const howToFor = (ex) => {
    const match = catalogueByName(ex.name)
    if (!match) return null
    const dose = readDose(ex)
    return { ...match, sets: dose.sets, reps: dose.reps, rest: dose.rest, day: ex.dayName }
  }

  return (
    <div>
      <h1 className="page-title">{t('exercises.title')}</h1>
      <p className="page-subtitle">{t('exercises.subtitle')}</p>

      <div className="search-bar">
        <i className="bi bi-search"></i>
        <input
          placeholder={t('exercises.searchPlaceholder')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label={t('exercises.searchAria')}
        />
      </div>

      <div className="filter-chips">
        {[
          { id: 'all', label: t('exercises.all') },
          { id: 'pending', label: t('exercises.pending') },
          { id: 'completed', label: t('exercises.completed') },
        ].map((f) => (
          <button
            key={f.id}
            className={`chip ${filter === f.id ? 'active' : ''}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {results.length === 0 ? (
        <div className="empty-state">
          <i className="bi bi-search"></i>
          <h4>{t('exercises.noMatches')}</h4>
          <p>{t('exercises.noMatchesBody')}</p>
        </div>
      ) : (
        results.map(({ day, ex }) => (
          <div
            key={ex.id}
            className="card"
            style={{ marginBottom: 12, cursor: 'pointer' }}
            onClick={() => { setActiveDayId(day.id); onNavigate('plan') }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 3 }}>
                  {ex.completed && <i className="bi bi-check-circle-fill" style={{ color: 'var(--green)', marginInlineEnd: 6 }}></i>}
                  {ex.name || t('exercises.untitled')}
                </div>
                <div style={{ color: 'var(--text-dim)', fontSize: 13 }}>
                  {dayLabel(day.name)} · {t('exercises.setsCount', { count: ex.sets.length })}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {howToFor(ex) && (
                  <HowToButton onClick={() => setOpenHowTo(howToFor(ex))} />
                )}
                <i className="bi bi-chevron-right chevron" style={{ color: 'var(--text-dim)' }}></i>
              </div>
            </div>
          </div>
        ))
      )}

      {openHowTo && (
        <ExerciseDetails exercise={openHowTo} dayTitle="" programName="" onClose={() => setOpenHowTo(null)} />
      )}
    </div>
  )
}
