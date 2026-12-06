import { Navigate, Outlet, useLocation } from 'react-router-dom'
import Spinner from '../components/Spinner'
import { useAuth } from '../context/AuthContext'

/** Redirects anonymous visitors to the login page. The server enforces every permission again on each API call. */
export default function ProtectedRoute({ role }) {
  const { status, hasRole } = useAuth()
  const location = useLocation()
  if (status === 'loading') return <Spinner label="Checking your session…" />
  if (status !== 'authenticated') return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  if (role && !hasRole(role)) return <Navigate to="/unauthorized" replace />
  return <Outlet />
}
