import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import Badge from '../components/Badge'
import ConfirmDialog from '../components/ConfirmDialog'
import ErrorState from '../components/ErrorState'
import PageHeader from '../components/PageHeader'
import ProgressBar from '../components/ProgressBar'
import Spinner from '../components/Spinner'
import TaskEditor from '../components/TaskEditor'
import { useToast } from '../context/ToastContext'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { errorMessage } from '../services/api'
import { addTask, deletePlan, deleteTask, getPlan, regeneratePlan, reschedulePlan, setTaskCompleted, updateTask } from '../services/planService'
import { formatDate, minutesToText, toISODate } from '../utils/format'

export default function StudyPlanDetails() {
  useDocumentTitle('Study plan')
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const toast = useToast()
  const { loading, data, error, reload } = useAsync(() => getPlan(id), [id])
  const [warnings, setWarnings] = useState(location.state?.warnings || [])
  const [editor, setEditor] = useState(null)       // { task? }
  const [confirm, setConfirm] = useState(null)     // 'regenerate' | 'delete' | { task }
  const [busy, setBusy] = useState(false)

  if (loading && !data) return <Spinner />
  if (error && !data) return <ErrorState error={error} onRetry={reload} title="Study plan not found" />

  const { summary, tasks } = data
  const byDate = tasks.reduce((acc, t) => ({ ...acc, [t.taskDate]: [...(acc[t.taskDate] || []), t] }), {})
  const today = toISODate()
  const minDate = summary.startDate
  const maxDate = summary.targetDate
  const missedCount = tasks.filter((t) => t.missed).length

  const run = async (action, success) => {
    setBusy(true)
    try {
      const result = await action()
      if (success) toast.success(success)
      if (result?.warnings) setWarnings(result.warnings)
      reload()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(false)
      setConfirm(null)
    }
  }

  const toggle = (task) => run(() => setTaskCompleted(task.id, task.status !== 'COMPLETED'))

  const saveTask = async (payload) => {
    if (editor.task) await updateTask(editor.task.id, payload)
    else await addTask(id, payload)
    toast.success(editor.task ? 'Task updated.' : 'Task added.')
    setEditor(null)
    reload()
  }

  const onConfirm = () => {
    if (confirm === 'regenerate') return run(() => regeneratePlan(id), 'Plan regenerated from today.')
    if (confirm === 'delete') {
      return run(async () => {
        await deletePlan(id)
        navigate('/study-plans')
      }, 'Study plan deleted.')
    }
    return run(() => deleteTask(confirm.task.id), 'Task deleted.')
  }

  return (
    <>
      <PageHeader title={summary.title} subtitle={`Until ${formatDate(summary.targetDate)} · ${minutesToText(summary.dailyMinutes)} per day`}
        actions={<>
          <button className="btn btn-secondary" onClick={() => run(() => reschedulePlan(id), 'Overdue tasks rescheduled.')} disabled={busy || missedCount === 0}>Reschedule missed ({missedCount})</button>
          <button className="btn btn-secondary" onClick={() => setConfirm('regenerate')} disabled={busy}>Regenerate</button>
          <button className="btn" onClick={() => setEditor({})}>Add task</button>
          <button className="btn btn-danger" onClick={() => setConfirm('delete')} disabled={busy}>Delete</button>
        </>} />

      <section className="card">
        <p><Badge value={summary.status} /> {summary.completedTasks} of {summary.totalTasks} tasks done ({summary.percentComplete}%)</p>
        <ProgressBar value={summary.percentComplete} label="Plan progress" />
      </section>

      {warnings.length > 0 && (
        <div className="alert alert-warning" role="status">
          <strong>Please note</strong>
          <ul>{warnings.map((w) => <li key={w}>{w}</li>)}</ul>
        </div>
      )}

      {tasks.length === 0 ? (
        <p className="muted">This plan has no tasks. Add one or regenerate the plan.</p>
      ) : (
        Object.entries(byDate).map(([date, list]) => (
          <section key={date} className={`card day${date === today ? ' day-today' : ''}`} aria-labelledby={`day-${date}`}>
            <h2 className="h3" id={`day-${date}`}>{formatDate(date)} {date === today && <Badge value="today" />}
              <span className="muted small"> · {minutesToText(list.reduce((s, t) => s + t.durationMinutes, 0))}</span></h2>
            <ul className="tasks">
              {list.map((t) => (
                <li key={t.id} className={`task${t.status === 'COMPLETED' ? ' task-done' : ''}${t.missed ? ' task-missed' : ''}`}>
                  <label className="task-check">
                    <input type="checkbox" checked={t.status === 'COMPLETED'} onChange={() => toggle(t)} disabled={busy} aria-label={`Mark "${t.title}" as ${t.status === 'COMPLETED' ? 'not done' : 'done'}`} />
                    <span>
                      <strong>{t.title}</strong>
                      {t.description && <span className="muted small block">{t.description}</span>}
                      <span className="small"><Badge value={t.taskType} /> {minutesToText(t.durationMinutes)} {t.missed && <Badge value="missed" kind="danger" />}</span>
                    </span>
                  </label>
                  <span className="row-actions">
                    <button className="btn btn-secondary btn-sm" onClick={() => setEditor({ task: t })}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => setConfirm({ task: t })}>Delete</button>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      <p><Link to="/study-plans">Back to all plans</Link></p>

      {editor && <TaskEditor task={editor.task} minDate={minDate} maxDate={maxDate} defaultDate={today >= minDate && today <= maxDate ? today : minDate} onSave={saveTask} onCancel={() => setEditor(null)} />}
      <ConfirmDialog open={Boolean(confirm)} danger={confirm !== 'regenerate'} busy={busy} confirmLabel={confirm === 'regenerate' ? 'Regenerate' : 'Delete'}
        title={confirm === 'regenerate' ? 'Regenerate remaining tasks?' : confirm === 'delete' ? 'Delete study plan?' : 'Delete task?'}
        message={confirm === 'regenerate' ? 'Pending tasks are replaced with a fresh schedule from today. Completed tasks and their topics are kept.' : confirm === 'delete' ? 'The plan and all of its tasks will be deleted.' : confirm?.task ? `"${confirm.task.title}" will be deleted.` : ''}
        onConfirm={onConfirm} onCancel={() => setConfirm(null)} />
    </>
  )
}
