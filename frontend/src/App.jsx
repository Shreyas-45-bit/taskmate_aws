import { useState, useEffect, Component } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import { getCurrentSession } from './services/auth'

// Error Boundary to catch render crashes and show them on screen
class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }
  componentDidCatch(error, info) {
    console.error('React Error Boundary caught:', error, info)
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '2rem',
          color: '#ff6b6b',
          background: '#0a0a1a',
          minHeight: '100vh',
          fontFamily: 'monospace'
        }}>
          <h2>⚠️ Something went wrong</h2>
          <pre style={{ whiteSpace: 'pre-wrap', marginTop: '1rem', color: '#94a3b8' }}>
            {this.state.error?.toString()}
          </pre>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null })
              window.location.href = '/login'
            }}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#6366f1',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          >
            Go to Login
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const location = useLocation()

  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    if (location.pathname === '/login' || location.pathname === '/signup') {
      validateAuth()
    }
  }, [location.pathname])

  const checkAuth = async () => {
    try {
      await getCurrentSession()
      setIsAuthenticated(true)
    } catch {
      setIsAuthenticated(false)
    } finally {
      setCheckingAuth(false)
    }
  }

  const validateAuth = async () => {
    try {
      await getCurrentSession()
    } catch {
      setIsAuthenticated(false)
    }
  }

  const handleLogin = () => {
    setIsAuthenticated(true)
  }

  if (checkingAuth) {
    return (
      <div className="app-loading">
        <div className="logo">
          <span className="logo-icon pulse">✦</span>
          <span className="logo-text">TaskMate</span>
        </div>
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Login onLogin={handleLogin} />
            )
          }
        />
        <Route
          path="/signup"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Signup />
            )
          }
        />
        <Route
          path="/dashboard"
          element={
            isAuthenticated ? (
              <Dashboard onLogout={() => setIsAuthenticated(false)} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </ErrorBoundary>
  )
}

export default App
