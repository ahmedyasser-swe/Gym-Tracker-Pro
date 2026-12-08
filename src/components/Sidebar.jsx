import { useT } from '../i18n/index.jsx'

const NAV_ITEMS = [
  { id: 'dashboard', key: 'nav.dashboard', icon: 'bi-grid-1x2-fill' },
  { id: 'plan', key: 'nav.plan', icon: 'bi-calendar-week-fill' },
  { id: 'programs', key: 'nav.programs', icon: 'bi-collection-fill' },
  { id: 'exercises', key: 'nav.exercises', icon: 'bi-search' },
  { id: 'settings', key: 'nav.settings', icon: 'bi-gear-fill' },
]

export default function Sidebar({ active, onNavigate }) {
  const { t } = useT()

  return (
    <nav className="sidebar" aria-label={t('nav.aria')}>
      <div className="brand">
        <div className="brand-mark"><i className="bi bi-lightning-charge-fill"></i></div>
        <div className="brand-text">IRON <span>TRACK</span></div>
      </div>

      {NAV_ITEMS.map((item) => (
        <button
          key={item.id}
          className={`nav-item ${active === item.id ? 'active' : ''}`}
          onClick={() => onNavigate(item.id)}
          aria-current={active === item.id ? 'page' : undefined}
        >
          <i className={`bi ${item.icon}`}></i>
          <span className="nav-label">{t(item.key)}</span>
        </button>
      ))}
    </nav>
  )
}
