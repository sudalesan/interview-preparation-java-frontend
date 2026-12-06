import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import ErrorState from '../components/ErrorState'
import FormField from '../components/FormField'
import PageHeader from '../components/PageHeader'
import Spinner from '../components/Spinner'
import { useToast } from '../context/ToastContext'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { errorMessage, fieldErrors } from '../services/api'
import { searchInterviews } from '../services/interviewService'
import { getCategories } from '../services/libraryService'
import { generatePlan } from '../services/planService'
import { getProfile } from '../services/profileService'
import { addDays, formatDateTime, toISODate } from '../utils/format'
import { hasErrors } from '../utils/validators'

export const METHODS = [
  ['READING', 'Reading notes'],
  ['WATCHING', 'Watching learning resources'],
  ['CODING', 'Coding practice'],
  ['QUESTIONS', 'Solving interview questions'],
  ['QUIZ', 'Multiple-choice quizzes'],
  ['PRACTICAL', 'Practical exercises'],
  ['MOCK_INTERVIEW', 'Mock interviews'],
  ['REVISION', 'Revision sessions'],
]

export function validateGenerator(v, today) {
  const hours = Number(v.hours)
  return {
    target: v.mode === 'interview' ? (v.interviewId ? '' : 'Select an interview') : !v.targetDate ? 'Choose the interview date' : v.targetDate <= today ? 'The interview date must be after today' : '',
    hours: hours >= 0.25 && hours <= 12 ? '' : 'Enter between 0.25 and 12 hours',
    subjects: v.subjectIds.length ? '' : 'Select at least one subject',
    methods: v.methods.length ? '' : 'Select at least one learning method',
  }
}

function GeneratorForm({ interviews, categories, profile }) {
  const navigate = useNavigate()
  const toast = useToast()
  const [params] = useSearchParams()
  const today = toISODate()
  const preselected = params.get('interviewId')
  const hasPreselected = interviews.some((i) => String(i.id) === preselected)
  const [form, setForm] = useState({
    title: '',
    mode: interviews.length ? 'interview' : 'date',
    interviewId: hasPreselected ? preselected : interviews[0] ? String(interviews[0].id) : '',
    targetDate: addDays(today, 14),
    hours: Math.round((profile.defaultStudyMinutes / 60) * 4) / 4,
    skillLevel: profile.skillLevel,
    subjectIds: [],
    methods: profile.learningMethods.length ? profile.learningMethods : ['READING', 'QUESTIONS', 'REVISION'],
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  const toggle = (field, value) => setForm((f) => ({ ...f, [field]: f[field].includes(value) ? f[field].filter((v) => v !== value) : [...f[field], value] }))

  const submit = async (e) => {
    e.preventDefault()
    const found = validateGenerator(form, today)
    setErrors(found)
    setServerError('')
    if (hasErrors(found)) return
    setBusy(true)
    try {
      const payload = {
        title: form.title.trim() || undefined,
        dailyMinutes: Math.round((Number(form.hours) * 60) / 5) * 5,
        skillLevel: form.skillLevel,
        subjectIds: form.subjectIds,
        methods: form.methods,
      }
      if (form.mode === 'interview') payload.interviewId = Number(form.interviewId)
      else payload.targetDate = form.targetDate
      const plan = await generatePlan(payload)
      toast.success('Your study plan is ready.')
      navigate(`/study-plans/${plan.summary.id}`, { state: { warnings: plan.warnings } })
    } catch (err) {
      setErrors(fieldErrors(err))
      setServerError(errorMessage(err, 'Could not generate the plan.'))
      setBusy(false)
    }
  }

  return (
    <form className="card form" onSubmit={submit} noValidate>
      {serverError && <p className="alert alert-error" role="alert">{serverError}</p>}
      <FormField label="Plan name (optional)">{(p) => <input {...p} maxLength={160} value={form.title} onChange={set('title')} />}</FormField>

      <fieldset>
        <legend>When is your interview?</legend>
        <div className="radio-row">
          <label><input type="radio" name="mode" checked={form.mode === 'interview'} disabled={!interviews.length} onChange={() => setForm((f) => ({ ...f, mode: 'interview' }))} /> Use one of my interviews</label>
          <label><input type="radio" name="mode" checked={form.mode === 'date'} onChange={() => setForm((f) => ({ ...f, mode: 'date' }))} /> Enter a date</label>
        </div>
        {form.mode === 'interview' ? (
          <FormField label="Interview" error={errors.target}>
            {(p) => (
              <select {...p} value={form.interviewId} onChange={set('interviewId')}>
                {interviews.map((i) => <option key={i.id} value={i.id}>{i.companyName}: {i.jobRole} ({formatDateTime(i.interviewAt)})</option>)}
              </select>
            )}
          </FormField>
        ) : (
          <FormField label="Interview date" error={errors.target}>
            {(p) => <input {...p} type="date" min={addDays(today, 1)} value={form.targetDate} onChange={set('targetDate')} />}
          </FormField>
        )}
      </fieldset>

      <div className="grid grid-2">
        <FormField label="Study hours per day" error={errors.hours} hint="For example 1.5 for an hour and a half.">
          {(p) => <input {...p} type="number" min={0.25} max={12} step={0.25} value={form.hours} onChange={set('hours')} />}
        </FormField>
        <FormField label="Current knowledge level">
          {(p) => (
            <select {...p} value={form.skillLevel} onChange={set('skillLevel')}>
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </select>
          )}
        </FormField>
      </div>

      <fieldset>
        <legend>Subjects to prepare</legend>
        {errors.subjects && <p className="field-error" role="alert">{errors.subjects}</p>}
        <div className="checks">
          {categories.map((c) => (
            <label key={c.id}><input type="checkbox" checked={form.subjectIds.includes(c.id)} onChange={() => toggle('subjectIds', c.id)} /> {c.name} <span className="muted small">({c.topicCount} topics)</span></label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>How do you like to learn?</legend>
        {errors.methods && <p className="field-error" role="alert">{errors.methods}</p>}
        <div className="checks">
          {METHODS.map(([value, text]) => (
            <label key={value}><input type="checkbox" checked={form.methods.includes(value)} onChange={() => toggle('methods', value)} /> {text}</label>
          ))}
        </div>
      </fieldset>

      <button className="btn" type="submit" disabled={busy}>{busy ? 'Generating…' : 'Generate study plan'}</button>
    </form>
  )
}

export default function StudyPlanGenerator() {
  useDocumentTitle('New study plan')
  const { loading, data, error, reload } = useAsync(
    () => Promise.all([searchInterviews({ status: 'SCHEDULED', size: 50, sort: 'interviewAt', dir: 'asc' }), getCategories(), getProfile()]),
    [],
  )
  if (loading && !data) return <Spinner />
  if (error && !data) return <ErrorState error={error} onRetry={reload} />
  const [interviews, categories, profile] = data
  const upcoming = interviews.content.filter((i) => i.daysLeft >= 1)
  return (
    <>
      <PageHeader title="Create a study plan" subtitle="A rule-based schedule built from your time, level and preferences." />
      <GeneratorForm interviews={upcoming} categories={categories} profile={profile} />
    </>
  )
}
