import { useT } from '../i18n/index.jsx'
import { FEEDBACK_WHATSAPP_NUMBER } from '../lib/feedbackNotice.js'

// A dismissible strip at the top of the app: one short note from Ahmed and one
// button that opens WhatsApp with the message already started.
export default function FeedbackNotice({ onDismiss }) {
  const { t } = useT()
  const href = `https://wa.me/${FEEDBACK_WHATSAPP_NUMBER}?text=${encodeURIComponent(t('notice.feedbackPrefill'))}`

  return (
    <section className="feedback-banner" aria-label={t('notice.feedbackAria')}>
      <div className="feedback-banner-body">
        <p className="feedback-banner-text">{t('notice.feedbackMessage')}</p>
        <a className="btn btn-primary feedback-banner-btn" href={href} target="_blank" rel="noopener noreferrer">
          <i className="bi bi-whatsapp" aria-hidden="true"></i>
          {t('notice.feedbackButton')}
        </a>
      </div>
      <button type="button" className="feedback-banner-close" onClick={onDismiss} aria-label={t('notice.feedbackDismiss')}>
        <i className="bi bi-x-lg" aria-hidden="true"></i>
      </button>
    </section>
  )
}
