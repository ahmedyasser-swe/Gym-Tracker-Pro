import { useT } from '../i18n/index.jsx'

const NAV_ITEMS = [
  { id: 'dashboard', key: 'nav.dashboard', icon: 'bi-grid-1x2-fill' },
  { id: 'plan', key: 'nav.plan', icon: 'bi-calendar-week-fill' },
  { id: 'programs', key: 'nav.programs', icon: 'dumbbell' },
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
          aria-label={t(item.key)}
        >
          {item.icon === 'dumbbell' ? (
            <i>
              <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false">
                <rect x="1.8" y="4.6" width="4.6" height="14.8" rx="1.8" />
                <rect x="17.6" y="4.6" width="4.6" height="14.8" rx="1.8" />
                <rect x="6.4" y="9.6" width="11.2" height="4.8" rx="1.6" />
              </svg>
            </i>
          ) : (
            <i className={`bi ${item.icon}`}></i>
          )}
          <span className="nav-label">{t(item.key)}</span>
        </button>
      ))}
    </nav>
  )
}
