import { Link, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function PublicLayout() {
  const { isAuthenticated } = useAuth()
  return (
    <div className="public-shell">
      <header className="public-header">
        <Link to="/" className="brand">
          Interview Prep
        </Link>
        <nav aria-label="Account">
          {isAuthenticated ? (
            <Link className="btn" to="/dashboard">
              Dashboard
            </Link>
          ) : (
            <>
              <Link className="btn btn-secondary" to="/login">
                Sign in
              </Link>
              <Link className="btn" to="/register">
                Create account
              </Link>
            </>
          )}
        </nav>
      </header>
      <main id="main" className="public-main">
        <Outlet />
      </main>
      <footer className="public-footer muted small">Interview Prep: rule-based planning for your next interview.</footer>
    </div>
  )
}
