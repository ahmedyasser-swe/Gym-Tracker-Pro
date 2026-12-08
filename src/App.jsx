import { useCallback, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Dashboard from './components/Dashboard.jsx'
import PlanView from './components/PlanView.jsx'
import ExercisesView from './components/ExercisesView.jsx'
import SettingsView from './components/SettingsView.jsx'
import AuthScreen from './components/AuthScreen.jsx'
import Toast from './components/Toast.jsx'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { useAuth } from './hooks/useAuth.js'
import { useWorkoutProgram } from './hooks/useWorkoutProgram.js'
import { supabaseConfigured } from './lib/supabase.js'
import { defaultDays, firstNameFromSession, makeId } from './utils/helpers.js'

export default function App() {
  const { session, loading, signIn, signUp, signOut } = useAuth()

  if (!supabaseConfigured) {
    return (
      <div className="auth-shell">
        <div className="auth-card">
          <div className="auth-eyebrow">Setup needed</div>
          <h1 className="auth-title">ACCOUNT NOT CONFIGURED</h1>
          <p className="auth-sub">
            This build has no Supabase project connected. Add VITE_SUPABASE_URL and
            VITE_SUPABASE_ANON_KEY to the environment and build again.
          </p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="auth-shell">
        <div className="auth-card">
          <div className="auth-eyebrow">IRON TRACK</div>
          <h1 className="auth-title">LOADING</h1>
          <p className="auth-sub">Checking your session...</p>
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
  const [page, setPage] = useState('dashboard')
  const [activeDayId, setActiveDayId] = useLocalStorage('iron-track:active-day', null)
  const [toasts, setToasts] = useState([])

  const pushToast = useCallback((message, type = 'success') => {
    const id = makeId('toast')
    setToasts((current) => [...current, { id, message, type }])
    setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 2400)
  }, [])

  const { days, setDays, replaceAll, loading, error, justSaved } = useWorkoutProgram(session, pushToast)
  const firstName = firstNameFromSession(session)

  const resetToDefault = async () => {
    await replaceAll(defaultDays())
    setActiveDayId(null)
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
            <p>Loading your workout...</p>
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

            {page === 'settings' && (
              <SettingsView
                days={days}
                replaceAll={replaceAll}
                resetToDefault={resetToDefault}
                onToast={pushToast}
                userEmail={session?.user?.email || ''}
                onSignOut={onSignOut}
              />
            )}
          </>
        )}

        <div className="footer-brand">
          <b>Ahmed Yasser</b><br />
          © 2026 All Rights Reserved.
        </div>
      </main>

      {justSaved && (
        <div className="saved-badge">
          <i className="bi bi-cloud-check-fill"></i> Changes saved automatically
        </div>
      )}

      <Toast toasts={toasts} />
    </div>
  )
}
