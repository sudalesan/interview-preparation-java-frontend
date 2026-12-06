import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Badge from '../components/Badge'
import ConfirmDialog from '../components/ConfirmDialog'
import ErrorState from '../components/ErrorState'
import PageHeader from '../components/PageHeader'
import Spinner from '../components/Spinner'
import { useToast } from '../context/ToastContext'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { errorMessage } from '../services/api'
import { deleteInterview, getInterview } from '../services/interviewService'
import { listPlans } from '../services/planService'
import { daysLeftText, formatDate, formatDateTime } from '../utils/format'

export default function InterviewDetails() {
  useDocumentTitle('Interview details')
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { loading, data, error, reload } = useAsync(() => Promise.all([getInterview(id), listPlans()]), [id])
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  if (loading && !data) return <Spinner />
  if (error && !data) return <ErrorState error={error} onRetry={reload} title="Interview not found" />
  const [interview, plans] = data
  const linkedPlans = plans.filter((p) => String(p.interviewId) === String(interview.id))

  const remove = async () => {
    setDeleting(true)
    try {
      await deleteInterview(id)
      toast.success('Interview deleted.')
      navigate('/interviews')
    } catch (err) {
      toast.error(errorMessage(err))
      setDeleting(false)
    }
  }

  return (
    <>
      <PageHeader title={`${interview.companyName}`} subtitle={interview.jobRole}
        actions={<>
          <Link className="btn btn-secondary" to={`/interviews/${id}/edit`}>Edit</Link>
          <button className="btn btn-danger" onClick={() => setConfirming(true)}>Delete</button>
        </>} />
      <section className="card">
        <dl className="details">
          <dt>Date and time</dt><dd>{formatDateTime(interview.interviewAt)} ({daysLeftText(interview.daysLeft)})</dd>
          <dt>Type</dt><dd><Badge value={interview.type} /></dd>
          <dt>Status</dt><dd><Badge value={interview.status} /></dd>
          {interview.location && (<><dt>Location</dt><dd>{interview.location}</dd></>)}
          {interview.meetingLink && (<><dt>Meeting link</dt><dd><a href={interview.meetingLink} target="_blank" rel="noopener noreferrer">{interview.meetingLink}</a></dd></>)}
          <dt>Notes</dt><dd className="pre">{interview.notes || 'No notes yet.'}</dd>
        </dl>
      </section>
      <section className="card">
        <h2>Preparation</h2>
        {linkedPlans.length === 0 ? (
          <p className="muted">You have no study plan for this interview yet.</p>
        ) : (
          <ul className="list">
            {linkedPlans.map((p) => (
              <li key={p.id}>
                <Link to={`/study-plans/${p.id}`}>{p.title}</Link>
                <span className="muted small">{p.percentComplete}% complete · until {formatDate(p.targetDate)}</span>
              </li>
            ))}
          </ul>
        )}
        <Link className="btn" to={`/study-plans/new?interviewId=${id}`}>Create a study plan for this interview</Link>
      </section>
      <ConfirmDialog open={confirming} danger busy={deleting} title="Delete interview?" confirmLabel="Delete"
        message="This permanently deletes the interview. Study plans created for it are kept." onConfirm={remove} onCancel={() => setConfirming(false)} />
    </>
  )
}
