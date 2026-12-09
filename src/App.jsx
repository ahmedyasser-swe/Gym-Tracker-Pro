import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Dashboard from './components/Dashboard.jsx'
import PlanView from './components/PlanView.jsx'
import ExercisesView from './components/ExercisesView.jsx'
import ProgramsView from './components/ProgramsView.jsx'
import SettingsView from './components/SettingsView.jsx'
import AuthScreen from './components/AuthScreen.jsx'
import SetPassword from './components/SetPassword.jsx'
import Toast from './components/Toast.jsx'
import FeedbackNotice from './components/FeedbackNotice.jsx'
import AdminPage from './components/AdminPage.jsx'
import { ADMIN_PATH } from './lib/admin.js'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { useAuth } from './hooks/useAuth.js'
import { useWorkoutProgram } from './hooks/useWorkoutProgram.js'
import { supabase, supabaseConfigured } from './lib/supabase.js'
import {
  FEEDBACK_ANSWER_CUTOFF,
  FEEDBACK_NOTICE_VERSION,
  FEEDBACK_PROMPT_ACTIONS,
  actionsNeeded,
  hasActionCount,
  hasRealWork,
  readActionCount,
  recordActions,
  shouldShowFeedbackNotice,
  writeActionCount,
} from './lib/feedbackNotice.js'
import { defaultDays, firstNameFromSession, makeId } from './utils/helpers.js'
import { displayName } from './utils/names.js'
import { useT } from './i18n/index.jsx'
import { programById } from './data/programs.js'
import {
  buildProgramDays,
  clearAppliedProgramId,
  markRestMigration,
  matchesProgram,
  readAppliedProgramId,
  readRestMigration,
  saveAppliedProgramId,
  withProgramRestDays,
} from './lib/programPlan.js'

export default function App() {
  const { session, loading, signIn, signUp, signOut, recovery, resetPassword, resendConfirmation, updatePassword, finishRecovery } = useAuth()
  const { t } = useT()

  if (!supabaseConfigured) {
    return (
      <div className="auth-shell">
        <div className="auth-card">
          <div className="auth-eyebrow">{t('app.setupEyebrow')}</div>
          <h1 className="auth-title">{t('app.setupTitle')}</h1>
          <p className="auth-sub">{t('app.setupBody')}</p>
        </div>
      </div>
    )
  }

  // The feedback page is a page of its own, on a path nobody can guess.
  if (typeof window !== 'undefined' && window.location.pathname.replace(/\/+$/, '') === ADMIN_PATH) {
    return <AdminPage session={session} loading={loading} />
  }

  if (loading) {
    return (
      <div className="auth-shell">
        <div className="auth-card">
          <div className="auth-eyebrow">IRON TRACK</div>
          <h1 className="auth-title">{t('app.loading')}</h1>
          <p className="auth-sub">{t('app.checking')}</p>
        </div>
      </div>
    )
  }

  if (recovery) {
    return (
      <SetPassword
        email={session?.user?.email || ''}
        onSave={async (password) => {
          const result = await updatePassword(password)
          if (!result.error) finishRecovery()
          return result
        }}
        onCancel={async () => {
          await signOut()
          finishRecovery()
        }}
      />
    )
  }

  if (!session) {
    return <AuthScreen onSignIn={signIn} onSignUp={signUp} onResetPassword={resetPassword} onResendConfirmation={resendConfirmation} />
  }

  return <Tracker session={session} onSignOut={signOut} onUpdatePassword={updatePassword} />
}

function Tracker({ session, onSignOut, onUpdatePassword }) {
  const { t, lang } = useT()
  const [page, setPage] = useState('dashboard')
  const [activeDayId, setActiveDayId] = useLocalStorage('iron-track:active-day', null)
  const [toasts, setToasts] = useState([])

  const pushToast = useCallback((message, type = 'success') => {
    const id = makeId('toast')
    setToasts((current) => [...current, { id, message, type }])
    setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 2400)
  }, [])

  const { days, setDays: setDaysRaw, replaceAll, loadLatest, loading, error, justSaved, pending } = useWorkoutProgram(session, pushToast)
  const firstName = displayName(firstNameFromSession(session), lang)
  const userId = session?.user?.id || ''

  // Ahmed's one-off note. Nothing is asked until the app has really been used.
  // Use is counted as actions inside the app (see lib/feedbackNotice.js): moving
  // to another section, and changing the workout itself. A page load alone does
  // not count.
  //
  // What happened to the note is remembered per account on the device: '' until
  // it is answered, then 'sent', 'dismissed' for good, or 'deferred:<actions at
  // the time>' until enough further use. An answer is also recorded in the
  // account itself, so sending it once keeps it away on any other device.
  const [noticeState, setNoticeState] = useLocalStorage(`iron-track:notice:${FEEDBACK_NOTICE_VERSION}:${userId}`, '')
  const [noticeAnsweredAtMount] = useState(() => noticeState === 'sent' || noticeState === 'dismissed')
  const [noticeClosed, setNoticeClosed] = useState(false)
  const [actionCount, setActionCount] = useState(() => readActionCount(userId))
  // null while the account is being asked, true when a feedback row already
  // exists there. Until the answer is known the note stays down.
  const [answeredOnAccount, setAnsweredOnAccount] = useState(null)
  const noticeVisible =
    shouldShowFeedbackNotice(userId) &&
    answeredOnAccount === false &&
    !noticeAnsweredAtMount &&
    !noticeClosed &&
    actionCount >= actionsNeeded(noticeState)

  // Someone who was already using the app before the counter existed should not
  // have to earn fifteen more actions. On the first run of this build only, the
  // counter is seeded from the work already saved in the account: any set with a
  // weight or reps in it, or a ready-made split they applied. Nothing saved means
  // nothing seeded, so a brand-new account starts at zero.
  useEffect(() => {
    if (!userId || loading) return
    const alreadyUsed = hasRealWork(days) || Boolean(readAppliedProgramId(userId))
    if (!hasActionCount(userId)) {
      setActionCount(writeActionCount(userId, alreadyUsed ? FEEDBACK_PROMPT_ACTIONS : 0))
      return
    }
    // A first open that could not load the program must not leave this device
    // stuck at zero: once the real work shows up, the seed is applied again.
    if (readActionCount(userId) === 0 && alreadyUsed) {
      setActionCount(writeActionCount(userId, FEEDBACK_PROMPT_ACTIONS))
    }
  }, [userId, loading, days])

  // One counted action: moving to a different section, or changing the workout.
  const countAction = useCallback(() => {
    if (!userId) return
    setActionCount(recordActions(userId, 1))
  }, [userId])

  // Every way of moving between sections goes through here.
  const navigate = useCallback(
    (next) => {
      if (next !== page) countAction()
      setPage(next)
    },
    [page, countAction]
  )

  // setDays is only ever called by a person changing the plan: logging a set,
  // adding an exercise or a day, applying a split, importing a backup.
  const setDays = useCallback(
    (next) => {
      countAction()
      return setDaysRaw(next)
    },
    [countAction, setDaysRaw]
  )

  // The account is the record that survives a new phone or a cleared browser.
  useEffect(() => {
    if (!userId || loading || !supabase) return undefined
    let cancelled = false
    supabase
      .from('feedback')
      .select('id')
      .gte('created_at', FEEDBACK_ANSWER_CUTOFF)
      .limit(1)
      .then(({ data, error }) => {
        if (cancelled || error) return
        const answered = Array.isArray(data) && data.length > 0
        setAnsweredOnAccount(answered)
        if (answered) setNoticeState((current) => (current === 'dismissed' ? current : 'sent'))
      })
    return () => {
      cancelled = true
    }
  }, [userId, loading])

  // Which ready-made program the plan is following. Remembered per account, and
  // only trusted while the plan on screen still looks like that program.
  const [appliedId, setAppliedId] = useState(() => readAppliedProgramId(userId))
  const appliedProgram = useMemo(() => {
    const program = programById(appliedId)
    return program && matchesProgram(days, program) ? program : null
  }, [appliedId, days])

  // A split applied before the splits carried a rest day gets one, once, in the
  // position that split puts it. Training days are reused as they are, so every
  // logged set stays where it is.
  const restMigrated = useRef(false)
  useEffect(() => {
    if (loading || restMigrated.current || !appliedProgram || !userId) return
    if (readRestMigration(userId)) return
    const next = withProgramRestDays(days, appliedProgram)
    restMigrated.current = true
    markRestMigration(userId)
    if (next) setDaysRaw(next)
  }, [loading, appliedProgram, days, setDays, userId])

  const resetToDefault = async () => {
    await replaceAll(defaultDays())
    setActiveDayId(null)
    clearAppliedProgramId(userId)
    setAppliedId(null)
  }

  // A program becomes the person's plan. The confirmation and the toast belong
  // to whichever screen asked for it.
  const applyProgram = useCallback(
    async (program) => {
      await replaceAll(buildProgramDays(program))
      setActiveDayId(null)
      saveAppliedProgramId(userId, program.id)
      setAppliedId(program.id)
    },
    [replaceAll, setActiveDayId, userId]
  )

  // Leaving a program puts the plan back to the seven empty days it started with.
  const leaveProgram = useCallback(async () => {
    await replaceAll(defaultDays())
    setActiveDayId(null)
    clearAppliedProgramId(userId)
    setAppliedId(null)
  }, [replaceAll, setActiveDayId, userId])

  return (
    <div className="app-shell">
      <Sidebar active={page} onNavigate={navigate} />

      <main className="main-content">
        {noticeVisible && (
          <FeedbackNotice
            name={firstName}
            userId={userId}
            onSaved={() => setNoticeState('sent')}
            onDeferred={() => {
              setNoticeState(`deferred:${actionCount}`)
              setNoticeClosed(true)
            }}
            onDismiss={() => {
              setNoticeState((current) => (current === 'sent' ? current : 'dismissed'))
              setNoticeClosed(true)
            }}
          />
        )}

        {error && (
          <div className="app-banner" role="status">
            <i className="bi bi-cloud-slash"></i>
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="card loading-card">
            <i className="bi bi-arrow-repeat"></i>
            <p>{t('app.loadingWorkout')}</p>
          </div>
        ) : (
          <>
            {page === 'dashboard' && (
              <Dashboard days={days} appliedProgram={appliedProgram} onNavigate={navigate} onSelectDay={setActiveDayId} firstName={firstName} onOpenPrograms={() => navigate('programs')} />
            )}

            {(page === 'plan') && (
              <PlanView
                days={days}
                setDays={setDays}
                activeDayId={activeDayId}
                setActiveDayId={setActiveDayId}
                onToast={pushToast}
                locked={Boolean(appliedProgram)}
              />
            )}

            {page === 'exercises' && (
              <ExercisesView days={days} onNavigate={navigate} setActiveDayId={setActiveDayId} />
            )}

            {page === 'programs' && (
              <ProgramsView
                days={days}
                appliedProgram={appliedProgram}
                onUseProgram={applyProgram}
                onLeaveProgram={leaveProgram}
                onToast={pushToast}
                onNavigate={navigate}
              />
            )}

            {page === 'settings' && (
              <SettingsView
                days={days}
                replaceAll={replaceAll}
                loadLatest={loadLatest}
                resetToDefault={resetToDefault}
                onToast={pushToast}
                userEmail={session?.user?.email || ''}
                userId={session?.user?.id || ''}
                onSignOut={onSignOut}
                onUpdatePassword={onUpdatePassword}
                appliedProgram={appliedProgram}
                onOpenPrograms={() => navigate('programs')}
              />
            )}
          </>
        )}

        <div className="footer-brand" dir="ltr">© 2026 · AY</div>
      </main>

      {pending ? (
        <div className="saved-badge pending" role="status">
          <i className="bi bi-phone"></i> {t('app.savedLocal')}
        </div>
      ) : justSaved && (
        <div className="saved-badge" role="status">
          <i className="bi bi-cloud-check-fill"></i> {t('app.savedAuto')}
        </div>
      )}

      <Toast toasts={toasts} />
    </div>
  )
}
