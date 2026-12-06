import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { unreadCount } from '../services/notificationService'

const LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/interviews', label: 'Interviews' },
  { to: '/study-plans', label: 'Study plans' },
  { to: '/daily', label: 'Daily preparation' },
  { to: '/library', label: 'Learning library' },
  { to: '/bookmarks', label: 'Bookmarks' },
  { to: '/resume', label: 'Resume' },
  { to: '/progress', label: 'Progress' },
  { to: '/notifications', label: 'Notifications' },
  { to: '/profile', label: 'Profile' },
  { to: '/settings', label: 'Settings' },
]

export default function AppLayout() {
  const { user, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    let cancelled = false
    unreadCount()
      .then((n) => !cancelled && setUnread(n))
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [location.pathname])

  const signOut = async () => {
    await logout()
    toast.info('You have been signed out.')
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <aside className={`sidebar${menuOpen ? ' sidebar-open' : ''}`} aria-label="Main navigation">
        <div className="brand">Interview Prep</div>
        <nav>
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} onClick={() => setMenuOpen(false)} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              {l.label}
              {l.to === '/notifications' && unread > 0 && (
                <span className="nav-count" aria-label={`${unread} unread`}>
                  {unread}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>
      {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} aria-hidden="true" />}
      <div className="content">
        <div className="topbar">
          <button className="btn btn-secondary menu-button" onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-label="Toggle navigation menu">
            Menu
          </button>
          <span className="topbar-user">{user?.fullName}</span>
          <button className="btn btn-secondary" onClick={signOut}>
            Sign out
          </button>
        </div>
        <main id="main" className="page">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
