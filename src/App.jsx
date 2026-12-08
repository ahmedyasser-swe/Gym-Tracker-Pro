import { useCallback, useEffect, useRef, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Dashboard from './components/Dashboard.jsx'
import PlanView from './components/PlanView.jsx'
import ExercisesView from './components/ExercisesView.jsx'
import ProgramsView from './components/ProgramsView.jsx'
import ProgramStartPrompt from './components/ProgramStartPrompt.jsx'
import SettingsView from './components/SettingsView.jsx'
import AuthScreen from './components/AuthScreen.jsx'
import Toast from './components/Toast.jsx'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { useAuth } from './hooks/useAuth.js'
import { useWorkoutProgram } from './hooks/useWorkoutProgram.js'
import { supabaseConfigured } from './lib/supabase.js'
import { defaultDays, firstNameFromSession, makeId } from './utils/helpers.js'
import { displayName } from './utils/names.js'
import { useT } from './i18n/index.jsx'
import {
  buildProgramDays,
  hasOwnPlan,
  markProgramPromptSeen,
  programPromptSeen,
} from './lib/programPlan.js'

export default function App() {
  const { session, loading, signIn, signUp, signOut } = useAuth()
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

  if (!session) {
    return <AuthScreen onSignIn={signIn} onSignUp={signUp} />
  }

  return <Tracker session={session} onSignOut={signOut} />
}

function Tracker({ session, onSignOut }) {
  const { t, lang } = useT()
  const [page, setPage] = useState('dashboard')
  const [activeDayId, setActiveDayId] = useLocalStorage('iron-track:active-day', null)
  const [toasts, setToasts] = useState([])

  const pushToast = useCallback((message, type = 'success') => {
    const id = makeId('toast')
    setToasts((current) => [...current, { id, message, type }])
    setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 2400)
  }, [])

  const { days, setDays, replaceAll, loadLatest, loading, error, justSaved } = useWorkoutProgram(session, pushToast)
  const firstName = displayName(firstNameFromSession(session), lang)
  const userId = session?.user?.id || ''

  const resetToDefault = async () => {
    await replaceAll(defaultDays())
    setActiveDayId(null)
  }

  // A program becomes the person's plan. The confirmation and the toast belong
  // to whichever screen asked for it.
  const applyProgram = useCallback(
    async (program) => {
      await replaceAll(buildProgramDays(program))
      setActiveDayId(null)
    },
    [replaceAll, setActiveDayId]
  )

  // The first-run question is asked once per account, and only while the plan is
  // still empty. Once it is answered or closed it does not come back.
  const [showStartPrompt, setShowStartPrompt] = useState(false)
  const promptCheckedRef = useRef(false)

  useEffect(() => {
    if (loading || promptCheckedRef.current || !userId) return
    promptCheckedRef.current = true
    if (hasOwnPlan(days) || programPromptSeen(userId)) return
    setShowStartPrompt(true)
  }, [loading, days, userId])

  const closeStartPrompt = () => {
    markProgramPromptSeen(userId)
    setShowStartPrompt(false)
  }

  const startFromPrompt = async (program) => {
    markProgramPromptSeen(userId)
    setShowStartPrompt(false)
    try {
      await applyProgram(program)
      pushToast(`${program.name} is now your plan`)
      setPage('plan')
    } catch (err) {
      pushToast(`Could not start that program: ${err.message}`, 'error')
    }
  }

  return (
    <div className="app-shell">
      <Sidebar active={page} onNavigate={setPage} />

      <main className="main-content">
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
              <Dashboard days={days} onNavigate={setPage} onSelectDay={setActiveDayId} firstName={firstName} />
            )}

            {(page === 'plan') && (
              <PlanView
                days={days}
                setDays={setDays}
                activeDayId={activeDayId}
                setActiveDayId={setActiveDayId}
                onToast={pushToast}
              />
            )}

            {page === 'exercises' && (
              <ExercisesView days={days} onNavigate={setPage} setActiveDayId={setActiveDayId} />
            )}

            {page === 'programs' && (
              <ProgramsView
                days={days}
                onUseProgram={applyProgram}
                onToast={pushToast}
                onNavigate={setPage}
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
                onSignOut={onSignOut}
              />
            )}
          </>
        )}

        <div className="footer-brand" dir="ltr">© 2026 · AY</div>
      </main>

      {justSaved && (
        <div className="saved-badge">
          <i className="bi bi-cloud-check-fill"></i> {t('app.savedAuto')}
        </div>
      )}

      <Toast toasts={toasts} />

      {showStartPrompt && (
        <ProgramStartPrompt
          onApply={startFromPrompt}
          onBuildOwn={() => {
            closeStartPrompt()
            setPage('plan')
          }}
          onBrowse={() => {
            closeStartPrompt()
            setPage('programs')
          }}
          onClose={closeStartPrompt}
        />
      )}
    </div>
  )
}
