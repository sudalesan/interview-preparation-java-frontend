import { useState } from 'react'
import { Link } from 'react-router-dom'
import Badge from '../components/Badge'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import PageHeader from '../components/PageHeader'
import ProgressBar from '../components/ProgressBar'
import Spinner from '../components/Spinner'
import { useToast } from '../context/ToastContext'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { errorMessage } from '../services/api'
import { deletePlan, listPlans } from '../services/planService'
import { formatDate, minutesToText } from '../utils/format'

export default function StudyPlans() {
  useDocumentTitle('Study plans')
  const toast = useToast()
  const { loading, data, error, reload } = useAsync(listPlans, [])
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const remove = async () => {
    setDeleting(true)
    try {
      await deletePlan(toDelete.id)
      toast.success('Study plan deleted.')
      setToDelete(null)
      reload()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <PageHeader title="Study plans" actions={<Link className="btn" to="/study-plans/new">New study plan</Link>} />
      {loading && !data ? <Spinner /> : error && !data ? <ErrorState error={error} onRetry={reload} /> : data.length === 0 ? (
        <EmptyState title="No study plans yet" action={<Link className="btn" to="/study-plans/new">Generate your first plan</Link>}>
          Tell us your interview date and available time, and we will build a daily schedule.
        </EmptyState>
      ) : (
        <ul className="cards">
          {data.map((p) => (
            <li key={p.id} className="card row-card">
              <div className="grow">
                <h2 className="h3"><Link to={`/study-plans/${p.id}`}>{p.title}</Link></h2>
                <p className="muted small">Until {formatDate(p.targetDate)} · {minutesToText(p.dailyMinutes)} per day · <Badge value={p.status} /></p>
                <ProgressBar value={p.percentComplete} label={`${p.title} progress`} />
                <p className="small">{p.completedTasks} of {p.totalTasks} tasks done ({p.percentComplete}%)</p>
              </div>
              <div className="row-actions">
                <Link className="btn btn-secondary" to={`/study-plans/${p.id}`}>Open</Link>
                <button className="btn btn-danger" onClick={() => setToDelete(p)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog open={Boolean(toDelete)} danger busy={deleting} title="Delete study plan?" confirmLabel="Delete"
        message={toDelete ? `"${toDelete.title}" and all of its tasks will be deleted.` : ''} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </>
  )
}
