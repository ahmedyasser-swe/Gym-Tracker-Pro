import { useState } from 'react'
import { PROGRAMS, programTotals } from '../data/programs.js'

/**
 * The one-time question a new account sees the first time it signs in with an
 * empty plan: start from a ready-made program, or build your own.
 *
 * Picking a program here applies it straight away. That is safe because the
 * prompt only appears while the plan is empty, so there is nothing to overwrite.
 */
export default function ProgramStartPrompt({ onApply, onBuildOwn, onBrowse, onClose }) {
  const [step, setStep] = useState('choice')
  const [applying, setApplying] = useState(false)

  const pick = async (program) => {
    setApplying(true)
    try {
      await onApply(program)
    } finally {
      setApplying(false)
    }
  }

  return (
    <div className="modal-overlay start-overlay">
      <div className="start-prompt" role="dialog" aria-modal="true" aria-labelledby="start-title">
        <button className="ex-detail-close" onClick={onClose} aria-label="Close">
          <i className="bi bi-x-lg"></i>
        </button>

        {step === 'choice' ? (
          <>
            <div className="start-eyebrow">Welcome to IRON TRACK</div>
            <h2 id="start-title" className="start-title">
              Start with a ready-made program, or build your own?
            </h2>
            <p className="start-copy">
              If you are new to the gym, a ready-made program tells you exactly what to do on day
              one: the exercises, the sets and the reps, laid out across the week. You can change
              anything afterwards.
            </p>
            <div className="start-actions">
              <button className="btn btn-primary start-btn" onClick={() => setStep('pick')}>
                <i className="bi bi-collection-fill"></i> Show me ready-made programs
              </button>
              <button className="btn btn-ghost start-btn" onClick={onBuildOwn}>
                <i className="bi bi-pencil-square"></i> I'll build my own plan
              </button>
            </div>
          </>
        ) : (
          <>
            <button className="start-back" onClick={() => setStep('choice')}>
              <i className="bi bi-arrow-left"></i> Back
            </button>
            <h2 id="start-title" className="start-title start-title-sm">
              Pick your program
            </h2>
            <p className="start-copy">
              It becomes your plan the moment you tap it. Nothing is locked, and you can switch at
              any time.
            </p>
            <div className="start-list">
              {PROGRAMS.map((program) => {
                const totals = programTotals(program)
                return (
                  <button
                    key={program.id}
                    className="start-option"
                    onClick={() => pick(program)}
                    disabled={applying}
                  >
                    <span className="start-option-mark">{program.short}</span>
                    <span className="start-option-main">
                      <span className="start-option-name">{program.name}</span>
                      <span className="start-option-meta">
                        {totals.days} days a week · {program.level}
                      </span>
                    </span>
                    <i className="bi bi-arrow-right"></i>
                  </button>
                )
              })}
            </div>
            <button className="start-browse" onClick={onBrowse}>
              Look at the full week of each program first
            </button>
          </>
        )}
      </div>
    </div>
  )
}
