import { useEffect, useState } from 'react'
import { useT } from '../i18n/index.jsx'

// His own account is the only one this page exists for. The server checks the
// same id again, so a wrong guess here only decides what is drawn, never what
// is readable.
const ADMIN_USER_ID = '17ed095d-8d0f-4171-962e-5e336035f6de'

function Star({ filled }) {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">
      <path
        d="M12 2.9l2.85 5.78 6.38.93-4.62 4.5 1.09 6.36L12 17.47l-5.7 3-1.09-6.36-4.62-4.5 6.38-.93z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Stars({ rating }) {
  if (!rating) return null
  return (
    <span className="admin-stars" aria-label={`${rating} / 5`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star key={value} filled={value <= rating} />
      ))}
    </span>
  )
}

// A date is a run of Latin digits with one month word in the middle. Left in a
// right-to-left paragraph the pieces swap places ("Dec 2026, 14:22 9"), and a
// number that follows an Arabic letter is read as an Arabic number, which turns
// the year and the time around. So the line is laid out left to right and each
// number sits in its own left-to-right island.
const LRI = '\u2066'
const PDI = '\u2069'
const island = (value) => `${LRI}${value}${PDI}`
const pad2 = (value) => String(value).padStart(2, '0')

function formatWhen(value, lang) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const month = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', { month: 'long' }).format(date)
  const day = island(date.getDate())
  const year = island(date.getFullYear())
  const time = island(`${pad2(date.getHours())}:${pad2(date.getMinutes())}`)
  return `${day} ${month} ${year}, ${time}`
}

function NotFound() {
  const { t } = useT()
  return (
    <div className="admin-shell">
      <div className="admin-card admin-404">
        <p className="admin-eyebrow">404</p>
        <h1>{t('admin.notFoundTitle')}</h1>
        <p className="admin-muted">{t('admin.notFoundBody')}</p>
        <a className="btn btn-outline" href="/">
          {t('admin.back')}
        </a>
      </div>
    </div>
  )
}

export default function AdminPage({ session, loading }) {
  const { t, lang } = useT()
  const [status, setStatus] = useState('idle') // idle | loading | ok | failed | gone
  const [data, setData] = useState(null)

  const isAdmin = Boolean(session?.user?.id) && session.user.id === ADMIN_USER_ID
  const token = session?.access_token

  useEffect(() => {
    if (!isAdmin || !token) return undefined
    let cancelled = false
    setStatus('loading')
    fetch('/api/admin-feedback', { headers: { Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        if (cancelled) return
        if (response.status === 404) {
          setStatus('gone')
          return
        }
        if (!response.ok) {
          setStatus('failed')
          return
        }
        setData(await response.json())
        setStatus('ok')
      })
      .catch(() => {
        if (!cancelled) setStatus('failed')
      })
    return () => {
      cancelled = true
    }
  }, [isAdmin, token])

  if (loading) {
    return (
      <div className="admin-shell">
        <div className="admin-card">
          <p className="admin-muted">{t('admin.loading')}</p>
        </div>
      </div>
    )
  }

  if (!isAdmin || status === 'gone') return <NotFound />

  if (status === 'failed') {
    return (
      <div className="admin-shell">
        <div className="admin-card admin-404">
          <h1>{t('admin.title')}</h1>
          <p className="admin-muted">{t('admin.failed')}</p>
          <a className="btn btn-outline" href="/">
            {t('admin.back')}
          </a>
        </div>
      </div>
    )
  }

  if (status !== 'ok' || !data) {
    return (
      <div className="admin-shell">
        <div className="admin-card">
          <p className="admin-muted">{t('admin.loading')}</p>
        </div>
      </div>
    )
  }

  const average = typeof data.average === 'number' ? data.average.toFixed(1) : null

  return (
    <div className="admin-shell">
      <header className="admin-head">
        <div>
          <p className="admin-eyebrow">IRON TRACK</p>
          <h1>{t('admin.title')}</h1>
          <p className="admin-muted">{t('admin.subtitle')}</p>
        </div>
        <a className="btn btn-outline admin-back" href="/">
          {t('admin.back')}
        </a>
      </header>

      <div className="admin-stats">
        <div className="admin-stat">
          <span className="admin-stat-value" dir="ltr">{average || '—'}</span>
          <span className="admin-stat-label">{t('admin.average')}</span>
        </div>
        <div className="admin-stat">
          <span className="admin-stat-value" dir="ltr">{data.count}</span>
          <span className="admin-stat-label">{t('admin.count', { count: data.count })}</span>
        </div>
      </div>

      {data.entries.length === 0 && <p className="admin-empty">{t('admin.empty')}</p>}

      <ul className="admin-list">
        {data.entries.map((entry) => (
          <li key={entry.id} className="admin-entry">
            <div className="admin-entry-head">
              <Stars rating={entry.rating} />
              {!entry.rating && <span className="admin-muted admin-small">{t('admin.noRating')}</span>}
              <span className="admin-when" dir="ltr">{formatWhen(entry.createdAt, lang)}</span>
            </div>
            {entry.message && <p className="admin-message" dir="auto">{entry.message}</p>}
            <p className="admin-who" dir="auto">
              <bdi>{entry.name || entry.email || t('admin.anonymous')}</bdi>
              {entry.name && entry.email && (
                <span className="admin-muted admin-small"> · <bdi dir="ltr">{entry.email}</bdi></span>
              )}
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}
