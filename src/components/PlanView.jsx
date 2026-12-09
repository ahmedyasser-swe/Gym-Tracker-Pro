import { useEffect } from 'react'
import DayCard from './DayCard.jsx'
import { makeId, dayStatus } from '../utils/helpers.js'
import { useT } from '../i18n/index.jsx'

export default function PlanView({ days, setDays, activeDayId, setActiveDayId, onToast, locked = false }) {
  const { t, dayLabel } = useT()

  useEffect(() => {
    if (!activeDayId && days.length > 0) setActiveDayId(days[0].id)
  }, [days, activeDayId, setActiveDayId])

  const activeDay = days.find((d) => d.id === activeDayId) || days[0]

  const addDay = () => {
    const newDay = {
      id: makeId('day'),
      name: `Day ${days.length + 1}`,
      description: '',
      status: 'not-started',
      isRest: false,
      exercises: [],
    }
    setDays([...days, newDay])
    setActiveDayId(newDay.id)
    onToast(t('plan.dayAdded'))
  }

  const updateDay = (updated) => {
    setDays(days.map((d) => (d.id === updated.id ? updated : d)))
  }

  const deleteDay = (id) => {
    const remaining = days.filter((d) => d.id !== id)
    setDays(remaining)
    if (activeDayId === id) setActiveDayId(remaining[0]?.id || null)
  }

  if (!activeDay) {
    return (
      <div className="empty-state">
        <i className="bi bi-calendar-plus"></i>
        <h4>{t('plan.emptyTitle')}</h4>
        <p>{t('plan.emptyBody')}</p>
        <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={addDay}>
          <i className="bi bi-plus-lg"></i> {t('plan.addDay')}
        </button>
      </div>
    )
  }

  return (
    <div>
      <h1 className="page-title">{t('plan.title')}</h1>
      <p className="page-subtitle">{t('plan.subtitle')}</p>

      <div className="day-nav">
        {days.map((day) => (
          <button
            key={day.id}
            className={`day-pill status-${dayStatus(day)} ${day.id === activeDayId ? 'active' : ''}`}
            onClick={() => setActiveDayId(day.id)}
          >
            <span className="dot"></span>
            {dayLabel(day.name)}
          </button>
        ))}
        {!locked && (
          <button className="day-pill day-pill-add" onClick={addDay}>
            <i className="bi bi-plus-lg"></i> {t('plan.addDay')}
          </button>
        )}
      </div>

      <div className="card">
        <DayCard
          key={activeDay.id}
          day={activeDay}
          locked={locked}
          onUpdateDay={updateDay}
          onDeleteDay={() => deleteDay(activeDay.id)}
          onToast={onToast}
        />
      </div>
    </div>
  )
}
