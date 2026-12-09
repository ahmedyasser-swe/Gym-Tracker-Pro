import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { LanguageProvider } from './i18n/index.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import './index.css'

if ('serviceWorker' in navigator) {
  // A page that was already under a service worker is running the build it
  // loaded. When a new worker takes over, reload once so the person gets the
  // new build without closing and reopening the app by hand. A first visit has
  // no controller, so it never reloads, and after the reload there is no
  // further change to react to, so it cannot loop.
  const wasControlled = Boolean(navigator.serviceWorker.controller)
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        if (wasControlled) {
          let reloading = false
          navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (reloading) return
            reloading = true
            window.location.reload()
          })
        }
        if (registration && registration.update) registration.update().catch(() => {})
      })
      .catch(() => {})
  })
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </ErrorBoundary>
  </React.StrictMode>,
)
