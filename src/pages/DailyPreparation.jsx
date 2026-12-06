import { useState } from 'react'
import { Link } from 'react-router-dom'
import Badge from '../components/Badge'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import PageHeader from '../components/PageHeader'
import ProgressBar from '../components/ProgressBar'
import Spinner from '../components/Spinner'
import { useToast } from '../context/ToastContext'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { errorMessage } from '../services/api'
import { missedTasks, setTaskCompleted, tasksForDate } from '../services/planService'
import { addDays, formatDate, minutesToText, percent, toISODate } from '../utils/format'

function TaskRow({ task, onToggle, busy }) {
  return (
    <li className={`task${task.status === 'COMPLETED' ? ' task-done' : ''}${task.missed ? ' task-missed' : ''}`}>
      <label className="task-check">
        <input type="checkbox" checked={task.status === 'COMPLETED'} onChange={() => onToggle(task)} disabled={busy} aria-label={`Mark "${task.title}" as ${task.status === 'COMPLETED' ? 'not done' : 'done'}`} />
        <span>
          <strong>{task.title}</strong>
          {task.description && <span className="muted small block">{task.description}</span>}
          <span className="small"><Badge value={task.taskType} /> {minutesToText(task.durationMinutes)} {task.missed && <Badge value="missed" kind="danger" />}</span>
        </span>
      </label>
      <Link className="small" to={`/study-plans/${task.planId}`}>Open plan</Link>
    </li>
  )
}

export default function DailyPreparation() {
  useDocumentTitle('Daily preparation')
  const toast = useToast()
  const today = toISODate()
  const [date, setDate] = useState(today)
  const [busy, setBusy] = useState(false)
  const { loading, data, error, reload } = useAsync(() => Promise.all([tasksForDate(date), missedTasks()]), [date])

  const toggle = async (task) => {
    setBusy(true)
    try {
      await setTaskCompleted(task.id, task.status !== 'COMPLETED')
      reload()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="Daily preparation" subtitle={formatDate(date)}
        actions={<>
          <button className="btn btn-secondary" onClick={() => setDate(addDays(date, -1))}>Previous day</button>
          <button className="btn btn-secondary" onClick={() => setDate(today)} disabled={date === today}>Today</button>
          <button className="btn btn-secondary" onClick={() => setDate(addDays(date, 1))}>Next day</button>
        </>} />
      <label className="inline-field">Go to date <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} /></label>

      {loading && !data ? <Spinner /> : error && !data ? <ErrorState error={error} onRetry={reload} /> : (() => {
        const [tasks, missed] = data
        const done = tasks.filter((t) => t.status === 'COMPLETED')
        const planned = tasks.reduce((s, t) => s + t.durationMinutes, 0)
        const completed = done.reduce((s, t) => s + t.durationMinutes, 0)
        const otherMissed = missed.filter((t) => t.taskDate !== date)
        return (
          <>
            <section className="card">
              <h2>Progress for the day</h2>
              {tasks.length === 0 ? <p className="muted">Nothing is scheduled for this day.</p> : (
                <>
                  <p>{done.length} of {tasks.length} tasks done ({minutesToText(completed)} of {minutesToText(planned)})</p>
                  <ProgressBar value={percent(completed, planned)} label="Daily progress" />
                </>
              )}
            </section>
            {tasks.length === 0 ? (
              <EmptyState title="No tasks for this day" action={<Link className="btn" to="/study-plans/new">Create a study plan</Link>}>Create a plan or pick another date.</EmptyState>
            ) : (
              <section className="card"><h2>Tasks</h2><ul className="tasks">{tasks.map((t) => <TaskRow key={t.id} task={t} onToggle={toggle} busy={busy} />)}</ul></section>
            )}
            {otherMissed.length > 0 && (
              <section className="card">
                <h2>Missed tasks ({otherMissed.length})</h2>
                <p className="muted small">Open the plan and use "Reschedule missed" to move them to the days that remain.</p>
                <ul className="tasks">{otherMissed.map((t) => <TaskRow key={t.id} task={t} onToggle={toggle} busy={busy} />)}</ul>
              </section>
            )}
          </>
        )
      })()}
    </>
  )
}
