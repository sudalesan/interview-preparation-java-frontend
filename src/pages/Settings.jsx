import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog'
import FormField from '../components/FormField'
import PageHeader from '../components/PageHeader'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { errorMessage, fieldErrors } from '../services/api'
import { logoutAllDevices } from '../services/authService'
import { changePassword, deleteAccount } from '../services/profileService'
import { getTheme, setTheme } from '../utils/theme'
import { hasErrors, validatePassword } from '../utils/validators'

export default function Settings() {
  useDocumentTitle('Settings')
  const { clearSession } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [theme, setThemeState] = useState(getTheme())
  const [form, setForm] = useState({ current: '', next: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteError, setDeleteError] = useState('')

  const pickTheme = (value) => { setTheme(value); setThemeState(value) }

  const submit = async (e) => {
    e.preventDefault()
    const found = {
      current: form.current ? '' : 'Current password is required',
      next: validatePassword(form.next),
      confirm: form.confirm === form.next ? '' : 'Passwords do not match',
    }
    setErrors(found)
    setServerError('')
    if (hasErrors(found)) return
    setBusy(true)
    try {
      await changePassword(form.current, form.next)
      clearSession()
      toast.success('Password changed. Please sign in again.')
      navigate('/login')
    } catch (err) {
      setErrors(fieldErrors(err))
      setServerError(errorMessage(err, 'Could not change the password.'))
      setBusy(false)
    }
  }

  const signOutEverywhere = async () => {
    try {
      await logoutAllDevices()
      clearSession()
      toast.success('Signed out of all devices.')
      navigate('/login')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const removeAccount = async () => {
    if (!deletePassword) { setDeleteError('Enter your password to confirm'); return }
    setBusy(true)
    setDeleteError('')
    try {
      await deleteAccount(deletePassword)
      clearSession()
      toast.success('Your account was deleted.')
      navigate('/')
    } catch (err) {
      setDeleteError(errorMessage(err, 'Could not delete the account.'))
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="Settings" />
      <section className="card" aria-labelledby="appearance">
        <h2 id="appearance">Appearance</h2>
        <div className="radio-row">
          {[['system', 'Match my device'], ['light', 'Light'], ['dark', 'Dark']].map(([value, text]) => (
            <label key={value}><input type="radio" name="theme" checked={theme === value} onChange={() => pickTheme(value)} /> {text}</label>
          ))}
        </div>
      </section>

      <form className="card form" onSubmit={submit} noValidate aria-labelledby="pwd">
        <h2 id="pwd">Change password</h2>
        <p className="muted small">You will be signed out of every device after changing your password.</p>
        {serverError && <p className="alert alert-error" role="alert">{serverError}</p>}
        <FormField label="Current password" error={errors.current || errors.currentPassword}>{(p) => <input {...p} type="password" autoComplete="current-password" value={form.current} onChange={(e) => setForm((f) => ({ ...f, current: e.target.value }))} />}</FormField>
        <FormField label="New password" error={errors.next || errors.newPassword} hint="8-72 characters with upper-case, lower-case, a digit and a special character.">{(p) => <input {...p} type="password" autoComplete="new-password" value={form.next} onChange={(e) => setForm((f) => ({ ...f, next: e.target.value }))} />}</FormField>
        <FormField label="Confirm new password" error={errors.confirm}>{(p) => <input {...p} type="password" autoComplete="new-password" value={form.confirm} onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))} />}</FormField>
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</button>
      </form>

      <section className="card" aria-labelledby="sessions">
        <h2 id="sessions">Sessions</h2>
        <p className="muted">Sign out everywhere if you used a shared computer or think someone else has access.</p>
        <button className="btn btn-secondary" onClick={signOutEverywhere}>Sign out of all devices</button>
      </section>

      <section className="card danger-zone" aria-labelledby="danger">
        <h2 id="danger">Delete account</h2>
        <p className="muted">This permanently deletes your account, interviews, study plans, progress and resume.</p>
        <button className="btn btn-danger" onClick={() => { setDeleting(true); setDeletePassword(''); setDeleteError('') }}>Delete my account</button>
      </section>

      <ConfirmDialog open={deleting} danger busy={busy} title="Delete your account?" confirmLabel="Delete account" onConfirm={removeAccount} onCancel={() => setDeleting(false)}
        message="This cannot be undone. Enter your password to confirm.">
        <FormField label="Password" error={deleteError}>{(p) => <input {...p} type="password" autoComplete="current-password" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} />}</FormField>
      </ConfirmDialog>
    </>
  )
}
