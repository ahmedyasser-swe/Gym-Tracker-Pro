import StatsCard from './StatsCard.jsx'
import { globalStats, dayStatus } from '../utils/helpers.js'
import { useT } from '../i18n/index.jsx'

const HERO_IMG = '/hero-lifter-new.jpg'
const HERO_IMG_DESK = '/hero-lifter-wide.jpg'

export default function Dashboard({ days, appliedProgram, onNavigate, onSelectDay, firstName, onOpenPrograms }) {
  const { t, dayLabel } = useT()
  const stats = globalStats(days)

  // Where "continue" goes: the first training day that is not finished yet, so
  // the button lands on the session he is up to rather than on day one again.
  const nextDay = days.find((day) => !day.isRest && dayStatus(day) !== 'completed')
    || days.find((day) => !day.isRest)
    || days[0]
  const continueSplit = () => {
    if (nextDay) onSelectDay(nextDay.id)
    onNavigate('plan')
  }

  return (
    <div>
      {firstName && (
        <div className="dash-greeting">
          <span className="dash-greeting-hello">{t('dashboard.greeting')}</span>
          <span className="dash-greeting-name">{firstName}</span>
        </div>
      )}

      <div className="hero" style={{ '--hero-img': `url(${HERO_IMG})`, '--hero-img-desk': `url(${HERO_IMG_DESK})` }}>
        <div>
          <div className="hero-eyebrow">{t('dashboard.heroEyebrow')}</div>
          <h1 className="hero-title">{t('dashboard.heroTitleTop')}<br /><em>{t('dashboard.heroTitleAccent')}</em></h1>
          <div className="hero-actions">
            {appliedProgram ? (
              <>
                <button className="btn btn-primary" onClick={continueSplit}>
                  <i className="bi bi-play-fill"></i> {t('dashboard.continueSplit')}
                </button>
                <button className="btn hero-programs hero-quiet" onClick={() => onOpenPrograms && onOpenPrograms()}>
                  <i className="bi bi-layers"></i> {t('dashboard.programs')}
                </button>
              </>
            ) : (
              <>
                <button className="btn btn-primary" onClick={() => onNavigate('plan')}>
                  <i className="bi bi-play-fill"></i> {t('dashboard.start')}
                </button>
                <button className="btn hero-programs" onClick={() => onOpenPrograms && onOpenPrograms()}>
                  <i className="bi bi-layers"></i> {t('dashboard.programs')}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="stat-grid stat-row">
        <StatsCard icon="bi-calendar3" value={stats.totalDays} label={t('dashboard.statDays')} />
        <StatsCard icon="bi-list-check" value={stats.totalExercises} label={t('dashboard.statExercises')} />
        <StatsCard icon="bi-stack" value={stats.totalSets} label={t('dashboard.statSets')} />
        <StatsCard icon="bi-graph-up-arrow" value={`${stats.workoutCompletion}%`} label={t('dashboard.statCompletion')} />
      </div>

      <div className="section-head">
        <h3>{t('dashboard.week')}</h3>
        <button className="btn btn-sm btn-outline" onClick={() => onNavigate('plan')}>
          {t('dashboard.viewPlan')} <i className="bi bi-arrow-right"></i>
        </button>
      </div>

      <div className="day-nav">
        {days.map((day) => (
          <button
            key={day.id}
            className={`day-pill status-${dayStatus(day)}`}
            onClick={() => { onSelectDay(day.id); onNavigate('plan') }}
          >
            {dayLabel(day.name)}
            {day.isRest && !/^\s*rest\s*$/i.test(String(day.name || '')) && (
              <span style={{ opacity: 0.6, fontWeight: 500 }}>{t('dashboard.restSuffix')}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
