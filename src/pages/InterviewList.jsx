import { useState } from 'react'
import { Link } from 'react-router-dom'
import Badge from '../components/Badge'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { INTERVIEW_TYPES } from '../components/InterviewForm'
import PageHeader from '../components/PageHeader'
import Pagination from '../components/Pagination'
import Spinner from '../components/Spinner'
import { useToast } from '../context/ToastContext'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { errorMessage } from '../services/api'
import { deleteInterview, searchInterviews } from '../services/interviewService'
import { daysLeftText, formatDateTime } from '../utils/format'

export default function InterviewList() {
  useDocumentTitle('Interviews')
  const toast = useToast()
  const [filters, setFilters] = useState({ q: '', status: '', type: '', sort: 'interviewAt', dir: 'asc', page: 0 })
  const [draft, setDraft] = useState('')
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const params = { ...filters, size: 10 }
  Object.keys(params).forEach((k) => params[k] === '' && delete params[k])
  const { loading, data, error, reload } = useAsync(() => searchInterviews(params), [JSON.stringify(params)])

  const update = (patch) => setFilters((f) => ({ ...f, page: 0, ...patch }))

  const confirmDelete = async () => {
    setDeleting(true)
    try {
      await deleteInterview(toDelete.id)
      toast.success('Interview deleted.')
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
      <PageHeader title="Interviews" subtitle="All your interviews in one place." actions={<Link className="btn" to="/interviews/new">Add interview</Link>} />
      <form className="card toolbar" role="search" onSubmit={(e) => { e.preventDefault(); update({ q: draft.trim() }) }}>
        <label className="sr-only" htmlFor="q">Search company or role</label>
        <input id="q" type="search" placeholder="Search company or role" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <label className="sr-only" htmlFor="status">Status</label>
        <select id="status" value={filters.status} onChange={(e) => update({ status: e.target.value })}>
          <option value="">All statuses</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        <label className="sr-only" htmlFor="type">Type</label>
        <select id="type" value={filters.type} onChange={(e) => update({ type: e.target.value })}>
          <option value="">All types</option>
          {INTERVIEW_TYPES.map((t) => <option key={t} value={t}>{t.replace('_', ' ').toLowerCase()}</option>)}
        </select>
        <label className="sr-only" htmlFor="sort">Sort by</label>
        <select id="sort" value={`${filters.sort}:${filters.dir}`} onChange={(e) => { const [sort, dir] = e.target.value.split(':'); update({ sort, dir }) }}>
          <option value="interviewAt:asc">Date (soonest first)</option>
          <option value="interviewAt:desc">Date (latest first)</option>
          <option value="companyName:asc">Company (A-Z)</option>
          <option value="createdAt:desc">Recently added</option>
        </select>
        <button className="btn" type="submit">Search</button>
      </form>

      {loading && !data ? <Spinner /> : error && !data ? <ErrorState error={error} onRetry={reload} /> : data.content.length === 0 ? (
        <EmptyState title="No interviews found" action={<Link className="btn" to="/interviews/new">Add interview</Link>}>
          {filters.q || filters.status || filters.type ? 'Try changing your search or filters.' : 'Add your first interview to start preparing.'}
        </EmptyState>
      ) : (
        <>
          <ul className="cards">
            {data.content.map((i) => (
              <li key={i.id} className="card row-card">
                <div>
                  <h2 className="h3"><Link to={`/interviews/${i.id}`}>{i.companyName}</Link></h2>
                  <p>{i.jobRole}</p>
                  <p className="muted small">{formatDateTime(i.interviewAt)} · {daysLeftText(i.daysLeft)}</p>
                  <p><Badge value={i.type} /> <Badge value={i.status} kind={i.status === 'COMPLETED' ? 'success' : i.status === 'CANCELLED' ? 'muted' : undefined} /></p>
                </div>
                <div className="row-actions">
                  <Link className="btn btn-secondary" to={`/interviews/${i.id}/edit`}>Edit</Link>
                  <button className="btn btn-danger" onClick={() => setToDelete(i)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={data.page} totalPages={data.totalPages} onChange={(page) => setFilters((f) => ({ ...f, page }))} />
        </>
      )}

      <ConfirmDialog open={Boolean(toDelete)} danger busy={deleting} title="Delete interview?" confirmLabel="Delete"
        message={toDelete ? `This permanently deletes your interview with ${toDelete.companyName}.` : ''}
        onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </>
  )
}
