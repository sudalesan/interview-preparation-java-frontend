import { useState } from 'react'
import { errorMessage, fieldErrors } from '../services/api'
import { hasErrors, validateRequired } from '../utils/validators'
import ConfirmDialog from './ConfirmDialog'
import FormField from './FormField'

const TYPES = ['CUSTOM', 'STUDY', 'WATCH', 'CODING', 'QUESTIONS', 'QUIZ', 'PRACTICAL', 'REVISION', 'MOCK_INTERVIEW']
const label = (v) => v.replace('_', ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase())

export function validateTask(v, minDate, maxDate) {
  const minutes = Number(v.durationMinutes)
  return {
    title: validateRequired(v.title, 'Title'),
    taskDate: !v.taskDate ? 'Date is required' : v.taskDate < minDate || v.taskDate > maxDate ? 'Date must be between the plan start and the interview date' : '',
    durationMinutes: Number.isInteger(minutes) && minutes >= 5 && minutes <= 720 ? '' : 'Enter 5 to 720 minutes',
  }
}

/** Add or edit a single task of a plan. */
export default function TaskEditor({ task, minDate, maxDate, defaultDate, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    taskDate: task?.taskDate || defaultDate,
    durationMinutes: task?.durationMinutes || 30,
    taskType: task?.taskType || 'CUSTOM',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const save = async () => {
    const found = validateTask(form, minDate, maxDate)
    setErrors(found)
    setServerError('')
    if (hasErrors(found)) return
    setBusy(true)
    try {
      await onSave({ ...form, durationMinutes: Number(form.durationMinutes), title: form.title.trim() })
    } catch (err) {
      setErrors(fieldErrors(err))
      setServerError(errorMessage(err, 'Could not save the task.'))
      setBusy(false)
    }
  }

  return (
    <ConfirmDialog open title={task ? 'Edit task' : 'Add task'} confirmLabel="Save task" busy={busy} onConfirm={save} onCancel={onCancel}>
      {serverError && <p className="alert alert-error" role="alert">{serverError}</p>}
      <FormField label="Title" error={errors.title}>{(p) => <input {...p} maxLength={200} value={form.title} onChange={set('title')} />}</FormField>
      <FormField label="Description (optional)" error={errors.description}>{(p) => <textarea {...p} rows={3} maxLength={2000} value={form.description} onChange={set('description')} />}</FormField>
      <div className="grid grid-3">
        <FormField label="Date" error={errors.taskDate}>{(p) => <input {...p} type="date" min={minDate} max={maxDate} value={form.taskDate} onChange={set('taskDate')} />}</FormField>
        <FormField label="Minutes" error={errors.durationMinutes}>{(p) => <input {...p} type="number" min={5} max={720} step={5} value={form.durationMinutes} onChange={set('durationMinutes')} />}</FormField>
        <FormField label="Type">{(p) => <select {...p} value={form.taskType} onChange={set('taskType')}>{TYPES.map((t) => <option key={t} value={t}>{label(t)}</option>)}</select>}</FormField>
      </div>
    </ConfirmDialog>
  )
}
