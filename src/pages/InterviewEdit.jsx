import { useNavigate, useParams } from 'react-router-dom'
import ErrorState from '../components/ErrorState'
import InterviewForm from '../components/InterviewForm'
import PageHeader from '../components/PageHeader'
import Spinner from '../components/Spinner'
import { useToast } from '../context/ToastContext'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getInterview, updateInterview } from '../services/interviewService'

export default function InterviewEdit() {
  useDocumentTitle('Edit interview')
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { loading, data, error, reload } = useAsync(() => getInterview(id), [id])

  if (loading && !data) return <Spinner />
  if (error && !data) return <ErrorState error={error} onRetry={reload} title="Interview not found" />

  const save = async (payload) => {
    await updateInterview(id, payload)
    toast.success('Interview updated.')
    navigate(`/interviews/${id}`)
  }
  return (
    <>
      <PageHeader title="Edit interview" />
      <InterviewForm initial={data} onSubmit={save} submitLabel="Save changes" showStatus />
    </>
  )
}
