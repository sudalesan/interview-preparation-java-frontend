import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import FormField from '../components/FormField'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { errorMessage } from '../services/api'
import { resetPassword } from '../services/authService'
import { hasErrors, validatePassword } from '../utils/validators'

export default function ResetPassword() {
  useDocumentTitle('Reset password')
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [done, setDone] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    const found = {
      password: validatePassword(form.password),
      confirm: form.confirm === form.password ? '' : 'Passwords do not match',
    }
    setErrors(found)
    setServerError('')
    if (hasErrors(found)) return
    setSubmitting(true)
    try {
      const data = await resetPassword(token, form.password)
      setDone(data.message)
    } catch (err) {
      setServerError(errorMessage(err, 'Could not reset the password.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (!token) {
    return (
      <div className="auth-card card">
        <h1>Reset password</h1>
        <p className="alert alert-error" role="alert">
          This reset link is missing its token. Request a new link.
        </p>
        <Link to="/forgot-password">Request a new link</Link>
      </div>
    )
  }

  return (
    <div className="auth-card card">
      <h1>Choose a new password</h1>
      {done ? (
        <>
          <p className="alert alert-success" role="status">
            {done}
          </p>
          <Link className="btn" to="/login">
            Sign in
          </Link>
        </>
      ) : (
        <form onSubmit={onSubmit} noValidate>
          {serverError && (
            <p className="alert alert-error" role="alert">
              {serverError}
            </p>
          )}
          <FormField label="New password" error={errors.password} hint="8-72 characters with upper-case, lower-case, a digit and a special character.">
            {(p) => <input {...p} type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} />}
          </FormField>
          <FormField label="Confirm new password" error={errors.confirm}>
            {(p) => <input {...p} type="password" autoComplete="new-password" value={form.confirm} onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))} />}
          </FormField>
          <button className="btn btn-block" type="submit" disabled={submitting}>
            {submitting ? 'Saving…' : 'Reset password'}
          </button>
        </form>
      )}
    </div>
  )
}
