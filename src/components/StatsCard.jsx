export default function StatsCard({ icon, value, label, positive }) {
  return (
    <div className={`stat-card ${positive ? 'positive' : ''}`}>
      <div className="stat-icon"><i className={`bi ${icon}`}></i></div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  )
}
