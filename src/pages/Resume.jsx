import { useEffect, useRef, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import ErrorState from '../components/ErrorState'
import PageHeader from '../components/PageHeader'
import Spinner from '../components/Spinner'
import { useToast } from '../context/ToastContext'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { errorMessage } from '../services/api'
import { deleteResume, fetchResumeBlob, getResume, uploadResume } from '../services/resumeService'
import { formatDateTime } from '../utils/format'

const MAX_BYTES = 5 * 1024 * 1024

export function validateResumeFile(file) {
  if (!file) return 'Choose a PDF file'
  if (!file.name.toLowerCase().endsWith('.pdf')) return 'Only PDF files are allowed'
  if (file.size > MAX_BYTES) return 'The file is larger than 5 MB'
  if (file.size === 0) return 'The file is empty'
  return ''
}

export default function Resume() {
  useDocumentTitle('Resume')
  const toast = useToast()
  const input = useRef(null)
  const { loading, data, error, reload } = useAsync(() => getResume().then((r) => ({ resume: r })).catch((e) => (e.response?.status === 404 ? { resume: null } : Promise.reject(e))), [])
  const [fileError, setFileError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [preview, setPreview] = useState({ url: null, failed: false })
  const version = data?.resume?.uploadedAt

  useEffect(() => {
    if (!version) return undefined
    let cancelled = false
    let objectUrl = null
    fetchResumeBlob()
      .then((blob) => {
        if (cancelled) return
        objectUrl = URL.createObjectURL(blob)
        setPreview({ url: objectUrl, failed: false })
      })
      .catch(() => !cancelled && setPreview({ url: null, failed: true }))
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [version])

  if (loading && !data) return <Spinner />
  if (error && !data) return <ErrorState error={error} onRetry={reload} />
  const resume = data.resume

  const onFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    const problem = validateResumeFile(file)
    setFileError(problem)
    if (problem) return
    setBusy(true)
    try {
      await uploadResume(file)
      toast.success(resume ? 'Resume replaced.' : 'Resume uploaded.')
      reload()
    } catch (err) {
      setFileError(errorMessage(err, 'Upload failed.'))
    } finally {
      setBusy(false)
    }
  }

  const download = async () => {
    try {
      const blob = await fetchResumeBlob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = resume.originalFilename
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const remove = async () => {
    setBusy(true)
    try {
      await deleteResume()
      toast.success('Resume deleted.')
      setPreview({ url: null, failed: false })
      setConfirmDelete(false)
      reload()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="Resume" subtitle="Your PDF resume is private: only you can view or download it." />
      <section className="card">
        {resume ? (
          <>
            <p><strong>{resume.originalFilename}</strong></p>
            <p className="muted small">{(resume.fileSize / 1024).toFixed(0)} KB · updated {formatDateTime(resume.uploadedAt)}</p>
            <div className="toolbar">
              <button className="btn" onClick={() => input.current.click()} disabled={busy}>Replace</button>
              <button className="btn btn-secondary" onClick={download}>Download</button>
              <button className="btn btn-danger" onClick={() => setConfirmDelete(true)} disabled={busy}>Delete</button>
            </div>
          </>
        ) : (
          <>
            <p>You have not uploaded a resume yet.</p>
            <button className="btn" onClick={() => input.current.click()} disabled={busy}>{busy ? 'Uploading…' : 'Upload PDF'}</button>
          </>
        )}
        <label className="sr-only" htmlFor="resume-file">Choose a PDF resume</label>
        <input id="resume-file" ref={input} className="hidden" type="file" accept="application/pdf,.pdf" onChange={onFile} />
        {fileError && <p className="field-error" role="alert">{fileError}</p>}
        <p className="muted small">PDF only, up to 5 MB.</p>
      </section>
      {resume && (
        <section className="card" aria-label="Resume preview">
          <h2>Preview</h2>
          {preview.failed ? <p className="alert alert-error" role="alert">The preview could not be loaded. You can still download the file.</p> : preview.url ? (
            <object className="pdf" data={preview.url} type="application/pdf" aria-label="PDF preview"><p>Your browser cannot show PDFs inline. Use Download instead.</p></object>
          ) : <Spinner label="Loading preview…" />}
        </section>
      )}
      <ConfirmDialog open={confirmDelete} danger busy={busy} title="Delete resume?" confirmLabel="Delete" message="The file is permanently removed from the server." onConfirm={remove} onCancel={() => setConfirmDelete(false)} />
    </>
  )
}
