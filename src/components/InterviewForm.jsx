import { useState } from 'react'
import { errorMessage, fieldErrors } from '../services/api'
import { toDateTimeInput } from '../utils/format'
import { hasErrors, validateRequired } from '../utils/validators'
import FormField from './FormField'

export const INTERVIEW_TYPES = ['TECHNICAL', 'HR', 'MANAGERIAL', 'CODING', 'SYSTEM_DESIGN', 'OTHER']
const label = (v) => v.replace('_', ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase())

const EMPTY = { companyName: '', jobRole: '', interviewAt: '', type: 'TECHNICAL', location: '', meetingLink: '', notes: '', status: 'SCHEDULED' }

export function validateInterview(v) {
  return {
    companyName: validateRequired(v.companyName, 'Company name'),
    jobRole: validateRequired(v.jobRole, 'Job role'),
    interviewAt: v.interviewAt ? '' : 'Interview date and time are required',
    meetingLink: !v.meetingLink || /^https?:\/\/\S+$/.test(v.meetingLink.trim()) ? '' : 'Meeting link must start with http:// or https://',
  }
}

export default function InterviewForm({ initial, onSubmit, submitLabel = 'Save interview', showStatus = false }) {
  const [form, setForm] = useState(initial ? { ...EMPTY, ...initial, interviewAt: toDateTimeInput(initial.interviewAt), location: initial.location || '', meetingLink: initial.meetingLink || '', notes: initial.notes || '' } : EMPTY)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    const found = validateInterview(form)
    setErrors(found)
    setServerError('')
    if (hasErrors(found)) return
    setSubmitting(true)
    try {
      await onSubmit({
        companyName: form.companyName.trim(),
        jobRole: form.jobRole.trim(),
        interviewAt: form.interviewAt,
        type: form.type,
        location: form.location.trim(),
        meetingLink: form.meetingLink.trim(),
        notes: form.notes,
        status: showStatus ? form.status : undefined,
      })
    } catch (err) {
      setErrors(fieldErrors(err))
      setServerError(errorMessage(err, 'Could not save the interview.'))
      setSubmitting(false)
    }
  }

  return (
    <form className="card form" onSubmit={submit} noValidate>
      {serverError && (
        <p className="alert alert-error" role="alert">
          {serverError}
        </p>
      )}
      <div className="grid grid-2">
        <FormField label="Company name" error={errors.companyName}>
          {(p) => <input {...p} maxLength={160} value={form.companyName} onChange={set('companyName')} />}
        </FormField>
        <FormField label="Job role" error={errors.jobRole}>
          {(p) => <input {...p} maxLength={160} value={form.jobRole} onChange={set('jobRole')} />}
        </FormField>
        <FormField label="Interview date and time" error={errors.interviewAt}>
          {(p) => <input {...p} type="datetime-local" value={form.interviewAt} onChange={set('interviewAt')} />}
        </FormField>
        <FormField label="Interview type" error={errors.type}>
          {(p) => (
            <select {...p} value={form.type} onChange={set('type')}>
              {INTERVIEW_TYPES.map((t) => (
                <option key={t} value={t}>
                  {label(t)}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField label="Location (optional)" error={errors.location}>
          {(p) => <input {...p} maxLength={255} value={form.location} onChange={set('location')} />}
        </FormField>
        <FormField label="Meeting link (optional)" error={errors.meetingLink}>
          {(p) => <input {...p} type="url" maxLength={500} placeholder="https://" value={form.meetingLink} onChange={set('meetingLink')} />}
        </FormField>
        {showStatus && (
          <FormField label="Status" error={errors.status}>
            {(p) => (
              <select {...p} value={form.status} onChange={set('status')}>
                {['SCHEDULED', 'COMPLETED', 'CANCELLED'].map((s) => (
                  <option key={s} value={s}>
                    {label(s)}
                  </option>
                ))}
              </select>
            )}
          </FormField>
        )}
      </div>
      <FormField label="Notes (optional)" error={errors.notes}>
        {(p) => <textarea {...p} rows={5} maxLength={5000} value={form.notes} onChange={set('notes')} />}
      </FormField>
      <button className="btn" type="submit" disabled={submitting}>
        {submitting ? 'Saving…' : submitLabel}
      </button>
    </form>
  )
}
