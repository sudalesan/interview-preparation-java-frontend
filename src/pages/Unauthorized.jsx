import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function Unauthorized() {
  useDocumentTitle('Access denied')
  return (
    <div className="state">
      <h1>Access denied</h1>
      <p>You do not have permission to view this page.</p>
      <Link className="btn" to="/dashboard">
        Go to dashboard
      </Link>
    </div>
  )
}
