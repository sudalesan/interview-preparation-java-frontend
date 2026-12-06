import { useNavigate } from 'react-router-dom'
import InterviewForm from '../components/InterviewForm'
import PageHeader from '../components/PageHeader'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { createInterview } from '../services/interviewService'

export default function InterviewNew() {
  useDocumentTitle('Add interview')
  const navigate = useNavigate()
  const toast = useToast()
  const save = async (payload) => {
    const created = await createInterview(payload)
    toast.success('Interview added.')
    navigate(`/interviews/${created.id}`)
  }
  return (
    <>
      <PageHeader title="Add interview" />
      <InterviewForm onSubmit={save} submitLabel="Add interview" />
    </>
  )
}
