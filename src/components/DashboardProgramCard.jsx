import { PROGRAMS, programTotals } from '../data/programs.js'

// Shown under the hero for as long as the account has no plan of its own, so a
// new person always has a way into the ready-made programs without hunting.
const QUICK_PICKS = ['full-body', 'ppl', 'upper-lower']

export default function DashboardProgramCard({ onNavigate }) {
  const quick = QUICK_PICKS.map((id) => PROGRAMS.find((program) => program.id === id)).filter(Boolean)

  return (
    <div className="dash-programs">
      <div className="dash-programs-main">
        <div className="dash-programs-eyebrow">
          <i className="bi bi-collection-fill"></i> Ready-made programs
        </div>
        <h3>Not sure what to do on day one?</h3>
        <p>
          Pick a program and the whole week is written for you: every exercise, how many sets, how
          many reps and how long to rest. Tap any exercise to see how it is done.
        </p>
        <div className="dash-programs-picks">
          {quick.map((program) => (
            <button key={program.id} className="dash-program-pick" onClick={() => onNavigate('programs')}>
              <span className="dash-program-pick-name">{program.name}</span>
              <span className="dash-program-pick-meta">
                {programTotals(program).days} days · {program.level}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="dash-programs-side">
        <button className="btn btn-primary" onClick={() => onNavigate('programs')}>
          <i className="bi bi-arrow-right"></i> See all {PROGRAMS.length} programs
        </button>
      </div>
    </div>
  )
}
