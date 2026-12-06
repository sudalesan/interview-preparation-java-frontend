import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Badge from '../components/Badge'
import ErrorState from '../components/ErrorState'
import PageHeader from '../components/PageHeader'
import Spinner from '../components/Spinner'
import { useToast } from '../context/ToastContext'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { errorMessage } from '../services/api'
import { getQuestion, setBookmark, updateQuestionProgress } from '../services/libraryService'

export default function QuestionDetails() {
  useDocumentTitle('Question')
  const { id } = useParams()
  const toast = useToast()
  const { loading, data, error, reload } = useAsync(() => getQuestion(id), [id])
  const [updated, setUpdated] = useState(null)
  const [showAnswer, setShowAnswer] = useState(false)
  const [busy, setBusy] = useState(false)

  if (loading && !data) return <Spinner />
  if (error && !data) return <ErrorState error={error} onRetry={reload} title="Question not found" />
  const q = updated && updated.id === data.id ? updated : data

  const act = async (fn) => {
    setBusy(true)
    try {
      setUpdated(await fn())
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="Interview question" subtitle={`${q.categoryName}${q.topicTitle ? ` · ${q.topicTitle}` : ''}`} />
      <section className="card">
        <p><Badge value={q.difficulty} /> <Badge value={q.questionType} /> {q.completed && <Badge value="completed" kind="success" />} {q.weak && <Badge value="weak topic" kind="warning" />}</p>
        <h2>{q.question}</h2>
        <button className="btn" onClick={() => setShowAnswer((s) => !s)} aria-expanded={showAnswer}>{showAnswer ? 'Hide answer' : 'Show answer'}</button>
        {showAnswer && (
          <div className="answer">
            <h3>Answer</h3>
            <p className="pre">{q.answer}</p>
            {q.explanation && (<><h3>Explanation</h3><p className="pre">{q.explanation}</p></>)}
          </div>
        )}
      </section>
      <section className="card toolbar" aria-label="Track this question">
        <button className="btn btn-secondary" disabled={busy} aria-pressed={q.bookmarked} onClick={() => act(() => setBookmark(q.id, !q.bookmarked))}>{q.bookmarked ? 'Remove bookmark' : 'Bookmark'}</button>
        <button className="btn btn-secondary" disabled={busy} aria-pressed={q.completed} onClick={() => act(() => updateQuestionProgress(q.id, { completed: !q.completed }))}>{q.completed ? 'Mark as not done' : 'Mark as completed'}</button>
        <button className="btn btn-secondary" disabled={busy} aria-pressed={q.weak} onClick={() => act(() => updateQuestionProgress(q.id, { weak: !q.weak }))}>{q.weak ? 'Remove weak-topic flag' : 'Mark as weak topic'}</button>
      </section>
      <p><Link to="/library">Back to the library</Link></p>
    </>
  )
}
