import { Link, useParams } from 'react-router-dom'
import Badge from '../components/Badge'
import ErrorState from '../components/ErrorState'
import PageHeader from '../components/PageHeader'
import QuestionCard from '../components/QuestionCard'
import Spinner from '../components/Spinner'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getTopic, searchQuestions } from '../services/libraryService'
import { minutesToText } from '../utils/format'

export default function TopicDetails() {
  useDocumentTitle('Topic')
  const { id } = useParams()
  const { loading, data, error, reload } = useAsync(() => Promise.all([getTopic(id), searchQuestions({ topicId: id, size: 50 })]), [id])
  if (loading && !data) return <Spinner />
  if (error && !data) return <ErrorState error={error} onRetry={reload} title="Topic not found" />
  const [topic, questions] = data
  return (
    <>
      <PageHeader title={topic.title} subtitle={topic.categoryName} />
      <section className="card">
        <p><Badge value={topic.difficulty} /> About {minutesToText(topic.estimatedMinutes)}</p>
        <h2>Study notes</h2>
        <p className="pre">{topic.content}</p>
      </section>
      <section aria-labelledby="tq">
        <h2 id="tq">Practice questions</h2>
        {questions.content.length === 0 ? <p className="muted">No questions for this topic yet.</p> : <ul className="cards">{questions.content.map((q) => <QuestionCard key={q.id} question={q} />)}</ul>}
      </section>
      <p><Link to="/library">Back to the library</Link></p>
    </>
  )
}
