import { useState } from 'react'
import { Link } from 'react-router-dom'
import FormField from '../components/FormField'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { errorMessage } from '../services/api'
import { forgotPassword } from '../services/authService'
import { validateEmail } from '../utils/validators'

export default function ForgotPassword() {
  useDocumentTitle('Forgot password')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [serverError, setServerError] = useState('')
  const [done, setDone] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    const problem = validateEmail(email)
    setError(problem)
    setServerError('')
    if (problem) return
    setSubmitting(true)
    try {
      const data = await forgotPassword(email.trim())
      setDone(data.message)
    } catch (err) {
      setServerError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-card card">
      <h1>Forgot your password?</h1>
      {done ? (
        <p className="alert alert-success" role="status">
          {done}
        </p>
      ) : (
        <form onSubmit={onSubmit} noValidate>
          <p className="muted">Enter your email and we will send a link to reset your password.</p>
          {serverError && (
            <p className="alert alert-error" role="alert">
              {serverError}
            </p>
          )}
          <FormField label="Email" error={error}>
            {(p) => <input {...p} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />}
          </FormField>
          <button className="btn btn-block" type="submit" disabled={submitting}>
            {submitting ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}
      <p className="small">
        <Link to="/login">Back to sign in</Link>
      </p>
    </div>
  )
}
