import StatsCard from './StatsCard.jsx'
import { globalStats, dayStatus } from '../utils/helpers.js'

const HERO_IMG = '/hero-lifter-new.jpg'
const HERO_IMG_DESK = '/hero-lifter-wide.jpg'

export default function Dashboard({ days, onNavigate, onSelectDay, firstName }) {
  const stats = globalStats(days)

  return (
    <div>
      {firstName && (
        <div className="dash-greeting">
          <span className="dash-greeting-hello">Welcome</span>
          <span className="dash-greeting-name">{firstName}</span>
        </div>
      )}

      <div className="hero" style={{ '--hero-img': `url(${HERO_IMG})`, '--hero-img-desk': `url(${HERO_IMG_DESK})` }}>
        <div>
          <div className="hero-eyebrow">Workout Program</div>
          <h1 className="hero-title">BUILD YOUR<br /><em>STRONGER SELF</em></h1>
          <p className="hero-copy">Plan your workouts. Track every set. Record every kilogram.</p>
          <button className="btn btn-primary" onClick={() => onNavigate('plan')}>
            <i className="bi bi-play-fill"></i> Start Workout
          </button>
        </div>
      </div>

      <div className="stat-grid stat-row">
        <StatsCard icon="bi-calendar3" value={stats.totalDays} label="Total Days" />
        <StatsCard icon="bi-list-check" value={stats.totalExercises} label="Total Exercises" />
        <StatsCard icon="bi-stack" value={stats.totalSets} label="Total Sets" />
        <StatsCard icon="bi-graph-up-arrow" value={`${stats.workoutCompletion}%`} label="Workout Completion" />
      </div>

      <div className="section-head">
        <h3>Your Week</h3>
        <button className="btn btn-sm btn-outline" onClick={() => onNavigate('plan')}>
          View full plan <i className="bi bi-arrow-right"></i>
        </button>
      </div>

      <div className="day-nav">
        {days.map((day) => (
          <button
            key={day.id}
            className={`day-pill status-${dayStatus(day)}`}
            onClick={() => { onSelectDay(day.id); onNavigate('plan') }}
          >
            {day.name}
            {day.isRest && <span style={{ opacity: 0.6, fontWeight: 500 }}>· Rest</span>}
          </button>
        ))}
      </div>
    </div>
  )
}
