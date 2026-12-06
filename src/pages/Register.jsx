import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import FormField from '../components/FormField'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { errorMessage, fieldErrors } from '../services/api'
import { hasErrors, validateEmail, validatePassword, validateRequired } from '../utils/validators'

export default function Register() {
  useDocumentTitle('Create account')
  const { register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    const found = {
      fullName: validateRequired(form.fullName, 'Full name'),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      confirm: form.confirm === form.password ? '' : 'Passwords do not match',
    }
    setErrors(found)
    setServerError('')
    if (hasErrors(found)) return
    setSubmitting(true)
    try {
      await register(form.fullName.trim(), form.email.trim(), form.password)
      toast.success('Account created. Welcome!')
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setErrors(fieldErrors(err))
      setServerError(errorMessage(err, 'Could not create the account.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-card card">
      <h1>Create your account</h1>
      <form onSubmit={onSubmit} noValidate>
        {serverError && (
          <p className="alert alert-error" role="alert">
            {serverError}
          </p>
        )}
        <FormField label="Full name" error={errors.fullName}>
          {(p) => <input {...p} autoComplete="name" value={form.fullName} onChange={set('fullName')} />}
        </FormField>
        <FormField label="Email" error={errors.email}>
          {(p) => <input {...p} type="email" autoComplete="email" value={form.email} onChange={set('email')} />}
        </FormField>
        <FormField label="Password" error={errors.password} hint="8-72 characters with upper-case, lower-case, a digit and a special character.">
          {(p) => <input {...p} type="password" autoComplete="new-password" value={form.password} onChange={set('password')} />}
        </FormField>
        <FormField label="Confirm password" error={errors.confirm}>
          {(p) => <input {...p} type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />}
        </FormField>
        <button className="btn btn-block" type="submit" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="small">
        Already registered? <Link to="/login">Sign in</Link>
      </p>
    </div>
  )
}
