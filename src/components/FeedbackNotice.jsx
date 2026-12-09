import { useState } from 'react'
import { useT } from '../i18n/index.jsx'
import { supabase } from '../lib/supabase.js'

const STARS = [1, 2, 3, 4, 5]

// Drawn inline rather than through the icon font, so the rating looks the same
// even when the icon CDN is slow or blocked.
function Star({ filled }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path
        d="M12 2.9l2.85 5.78 6.38.93-4.62 4.5 1.09 6.36L12 17.47l-5.7 3-1.09-6.36-4.62-4.5 6.38-.93z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// Ahmed's note: a welcome, a line of thanks, five stars and a box for anything
// the person wants to say. The rating and the note are saved to the feedback
// table, one row per send.
export default function FeedbackNotice({ name, userId, onDismiss, onSaved, onDeferred }) {
  const { t } = useT()
  const [rating, setRating] = useState(0)
  const [notes, setNotes] = useState('')
  const [status, setStatus] = useState('idle') // idle | saving | done | error
  const canSend = (rating > 0 || notes.trim().length > 0) && status !== 'saving'

  const send = async () => {
    if (!canSend) return
    setStatus('saving')
    const { error } = await supabase.from('feedback').insert({
      user_id: userId,
      rating: rating || null,
      message: notes.trim() || null,
    })
    if (error) {
      setStatus('error')
      return
    }
    setStatus('done')
    onSaved?.()
  }

  if (status === 'done') {
    return (
      <section className="feedback-banner" aria-label={t('notice.feedbackAria')}>
        <div className="feedback-banner-body">
          <p className="feedback-banner-thanks">
            <i className="bi bi-check-circle" aria-hidden="true"></i>
            <span>{t('notice.feedbackThanks')}</span>
          </p>
        </div>
        <button type="button" className="feedback-banner-close" onClick={onDismiss} aria-label={t('notice.feedbackDismiss')}>
          <i className="bi bi-x-lg" aria-hidden="true"></i>
        </button>
      </section>
    )
  }

  return (
    <section className="feedback-banner" aria-label={t('notice.feedbackAria')}>
      <div className="feedback-banner-body">
        <p className="feedback-banner-greeting">{t('notice.feedbackGreeting', { name })}</p>
        <p className="feedback-banner-text">{t('notice.feedbackMessage')}</p>

        <div className="feedback-stars" role="radiogroup" aria-label={t('notice.feedbackRateAria')}>
          {STARS.map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              aria-label={t('notice.feedbackStar', { count: value })}
              className={`feedback-star${value <= rating ? ' is-on' : ''}`}
              onClick={() => setRating(value)}
            >
              <Star filled={value <= rating} />
            </button>
          ))}
        </div>

        <textarea
          className="feedback-notes"
          rows={3}
          maxLength={1000}
          aria-label={t('notice.feedbackNotesAria')}
          placeholder={t('notice.feedbackNotesPlaceholder')}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />

        {status === 'error' && (
          <p className="feedback-error" role="alert">
            {t('notice.feedbackError')}
          </p>
        )}

        <div className="feedback-actions">
          <button type="button" className="btn btn-ghost feedback-defer" onClick={onDeferred}>
            {t('notice.feedbackDefer')}
          </button>
          <button type="button" className="btn btn-primary" onClick={send} disabled={!canSend}>
            {status === 'saving' ? t('notice.feedbackSending') : t('notice.feedbackSend')}
          </button>
        </div>
      </div>

      <button type="button" className="feedback-banner-close" onClick={onDismiss} aria-label={t('notice.feedbackDismiss')}>
        <i className="bi bi-x-lg" aria-hidden="true"></i>
      </button>
    </section>
  )
}
