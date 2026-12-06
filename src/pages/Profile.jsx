import { useState } from 'react'
import ErrorState from '../components/ErrorState'
import FormField from '../components/FormField'
import PageHeader from '../components/PageHeader'
import Spinner from '../components/Spinner'
import { METHODS } from './StudyPlanGenerator'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { errorMessage, fieldErrors } from '../services/api'
import { getProfile, updateProfile } from '../services/profileService'
import { hasErrors, validateRequired } from '../utils/validators'

export function validateProfile(v) {
  const year = v.graduationYear === '' ? null : Number(v.graduationYear)
  const minutes = Number(v.defaultStudyMinutes)
  return {
    fullName: validateRequired(v.fullName, 'Full name'),
    graduationYear: year === null || (Number.isInteger(year) && year >= 1980 && year <= 2100) ? '' : 'Enter a year between 1980 and 2100',
    defaultStudyMinutes: Number.isInteger(minutes) && minutes >= 15 && minutes <= 720 ? '' : 'Enter 15 to 720 minutes',
  }
}

function ProfileForm({ profile }) {
  const { updateUser } = useAuth()
  const toast = useToast()
  const [form, setForm] = useState({
    fullName: profile.fullName,
    college: profile.college || '',
    education: profile.education || '',
    graduationYear: profile.graduationYear ?? '',
    technicalSkills: profile.technicalSkills || '',
    careerInterests: profile.careerInterests || '',
    skillLevel: profile.skillLevel,
    defaultStudyMinutes: profile.defaultStudyMinutes,
    learningMethods: profile.learningMethods,
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  const toggleMethod = (m) => setForm((f) => ({ ...f, learningMethods: f.learningMethods.includes(m) ? f.learningMethods.filter((x) => x !== m) : [...f.learningMethods, m] }))

  const submit = async (e) => {
    e.preventDefault()
    const found = validateProfile(form)
    setErrors(found)
    setServerError('')
    if (hasErrors(found)) return
    setBusy(true)
    try {
      const saved = await updateProfile({
        ...form,
        graduationYear: form.graduationYear === '' ? null : Number(form.graduationYear),
        defaultStudyMinutes: Number(form.defaultStudyMinutes),
      })
      updateUser(saved)
      toast.success('Profile saved.')
    } catch (err) {
      setErrors(fieldErrors(err))
      setServerError(errorMessage(err, 'Could not save your profile.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="card form" onSubmit={submit} noValidate>
      {serverError && <p className="alert alert-error" role="alert">{serverError}</p>}
      <div className="grid grid-2">
        <FormField label="Full name" error={errors.fullName}>{(p) => <input {...p} maxLength={120} value={form.fullName} onChange={set('fullName')} />}</FormField>
        <FormField label="Email" hint="Your email is your sign-in name and cannot be changed here.">{(p) => <input {...p} value={profile.email} readOnly />}</FormField>
        <FormField label="College" error={errors.college}>{(p) => <input {...p} maxLength={160} value={form.college} onChange={set('college')} />}</FormField>
        <FormField label="Education" error={errors.education}>{(p) => <input {...p} maxLength={160} placeholder="For example B.E. Computer Science" value={form.education} onChange={set('education')} />}</FormField>
        <FormField label="Graduation year" error={errors.graduationYear}>{(p) => <input {...p} type="number" min={1980} max={2100} value={form.graduationYear} onChange={set('graduationYear')} />}</FormField>
        <FormField label="Default study minutes per day" error={errors.defaultStudyMinutes}>{(p) => <input {...p} type="number" min={15} max={720} step={5} value={form.defaultStudyMinutes} onChange={set('defaultStudyMinutes')} />}</FormField>
        <FormField label="Current knowledge level">{(p) => <select {...p} value={form.skillLevel} onChange={set('skillLevel')}><option value="BEGINNER">Beginner</option><option value="INTERMEDIATE">Intermediate</option><option value="ADVANCED">Advanced</option></select>}</FormField>
      </div>
      <FormField label="Technical skills" error={errors.technicalSkills} hint="Separate with commas.">{(p) => <textarea {...p} rows={2} maxLength={500} value={form.technicalSkills} onChange={set('technicalSkills')} />}</FormField>
      <FormField label="Career interests" error={errors.careerInterests}>{(p) => <textarea {...p} rows={2} maxLength={500} value={form.careerInterests} onChange={set('careerInterests')} />}</FormField>
      <fieldset>
        <legend>Preferred learning methods</legend>
        <div className="checks">{METHODS.map(([value, text]) => <label key={value}><input type="checkbox" checked={form.learningMethods.includes(value)} onChange={() => toggleMethod(value)} /> {text}</label>)}</div>
      </fieldset>
      <button className="btn" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
    </form>
  )
}

export default function Profile() {
  useDocumentTitle('Profile')
  const { loading, data, error, reload } = useAsync(getProfile, [])
  if (loading && !data) return <Spinner />
  if (error && !data) return <ErrorState error={error} onRetry={reload} />
  return (
    <>
      <PageHeader title="Profile" subtitle="These details personalise your study plans." />
      <ProfileForm profile={data} />
    </>
  )
}
