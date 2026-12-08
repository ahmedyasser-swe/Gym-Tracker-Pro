import { Component } from 'react'

const STORAGE_KEY = 'iron-track:days'

/**
 * Catches render errors anywhere in the app shell so a single malformed record
 * shows a recoverable message instead of a blank white page.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null, confirmReset: false }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('IRON TRACK failed to render:', error, info)
  }

  handleRetry = () => {
    this.setState({ error: null, confirmReset: false })
  }

  handleReload = () => {
    window.location.reload()
  }

  handleReset = () => {
    if (!this.state.confirmReset) {
      this.setState({ confirmReset: true })
      return
    }
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch (err) {
      console.error('Could not clear the unreadable plan', err)
    }
    window.location.reload()
  }

  render() {
    const { error, confirmReset } = this.state
    if (!error) return this.props.children

    return (
      <div className="crash-screen" role="alert">
        <div className="crash-card">
          <i className="bi bi-exclamation-triangle-fill"></i>
          <h2>Something in your program could not be shown</h2>
          <p>
            Nothing was deleted. Your saved workout is still on this device, but one record is in a
            shape the app can't display. Try again first. If it keeps failing, start over with a
            fresh 7-day plan.
          </p>
          <div className="crash-actions">
            <button className="btn btn-primary" onClick={this.handleRetry}>
              <i className="bi bi-arrow-clockwise"></i> Try again
            </button>
            <button className="btn btn-ghost" onClick={this.handleReload}>
              Reload the app
            </button>
            <button className={`btn ${confirmReset ? 'btn-danger' : 'btn-outline'}`} onClick={this.handleReset}>
              {confirmReset ? 'Click again to erase the plan' : 'Start over with a fresh plan'}
            </button>
          </div>
          <details className="crash-details">
            <summary>Technical details</summary>
            <pre>{String((error && error.message) || error)}</pre>
          </details>
        </div>
      </div>
    )
  }
}
