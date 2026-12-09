export default function Toast({ toasts }) {
  // A live region, so a save or a failure is spoken instead of only shown.
  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type === 'error' ? 'error' : ''}`}>
          <i className={`bi ${t.type === 'error' ? 'bi-exclamation-circle' : 'bi-check-circle'}`} aria-hidden="true"></i>
          {t.message}
        </div>
      ))}
    </div>
  )
}
