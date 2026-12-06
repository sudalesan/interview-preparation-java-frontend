import { useState } from 'react'
import { Link } from 'react-router-dom'
import Badge from '../components/Badge'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import PageHeader from '../components/PageHeader'
import Pagination from '../components/Pagination'
import QuestionCard from '../components/QuestionCard'
import Spinner from '../components/Spinner'
import { useToast } from '../context/ToastContext'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { errorMessage } from '../services/api'
import { getCategories, getTopics, searchQuestions, setBookmark } from '../services/libraryService'
import { minutesToText } from '../utils/format'

export default function Library() {
  useDocumentTitle('Learning library')
  const toast = useToast()
  const [filters, setFilters] = useState({ categoryId: '', q: '', difficulty: '', type: '', page: 0 })
  const [draft, setDraft] = useState('')
  const categories = useAsync(getCategories, [])
  const topics = useAsync(() => (filters.categoryId ? getTopics(filters.categoryId) : Promise.resolve([])), [filters.categoryId])

  const params = { ...filters, size: 10 }
  Object.keys(params).forEach((k) => params[k] === '' && delete params[k])
  const questions = useAsync(() => searchQuestions(params), [JSON.stringify(params)])

  const update = (patch) => setFilters((f) => ({ ...f, page: 0, ...patch }))

  const toggleBookmark = async (q) => {
    try {
      await setBookmark(q.id, !q.bookmarked)
      questions.reload()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  if (categories.loading && !categories.data) return <Spinner />
  if (categories.error && !categories.data) return <ErrorState error={categories.error} onRetry={categories.reload} />

  return (
    <>
      <PageHeader title="Learning library" subtitle="Study notes and interview questions with answers." />
      <div className="chips" role="group" aria-label="Filter by subject">
        <button className={`chip${filters.categoryId === '' ? ' chip-active' : ''}`} onClick={() => update({ categoryId: '' })} aria-pressed={filters.categoryId === ''}>All subjects</button>
        {categories.data.map((c) => (
          <button key={c.id} className={`chip${filters.categoryId === c.id ? ' chip-active' : ''}`} onClick={() => update({ categoryId: c.id })} aria-pressed={filters.categoryId === c.id}>
            {c.name} <span className="muted small">{c.questionCount}</span>
          </button>
        ))}
      </div>

      {filters.categoryId && (
        <section className="card" aria-labelledby="topics-heading">
          <h2 id="topics-heading">Study topics</h2>
          {topics.loading && !topics.data ? <Spinner /> : topics.error ? <ErrorState error={topics.error} onRetry={topics.reload} /> : (
            <ul className="list">
              {topics.data.map((t) => (
                <li key={t.id}>
                  <Link to={`/library/topics/${t.id}`}>{t.title}</Link>
                  <span className="muted small"><Badge value={t.difficulty} /> {minutesToText(t.estimatedMinutes)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <form className="card toolbar" role="search" onSubmit={(e) => { e.preventDefault(); update({ q: draft.trim() }) }}>
        <label className="sr-only" htmlFor="lq">Search questions</label>
        <input id="lq" type="search" placeholder="Search interview questions" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <label className="sr-only" htmlFor="ld">Difficulty</label>
        <select id="ld" value={filters.difficulty} onChange={(e) => update({ difficulty: e.target.value })}>
          <option value="">Any difficulty</option>
          <option value="BEGINNER">Beginner</option>
          <option value="INTERMEDIATE">Intermediate</option>
          <option value="ADVANCED">Advanced</option>
        </select>
        <label className="sr-only" htmlFor="lt">Question type</label>
        <select id="lt" value={filters.type} onChange={(e) => update({ type: e.target.value })}>
          <option value="">Any type</option>
          <option value="TECHNICAL">Technical</option>
          <option value="CODING">Coding</option>
          <option value="HR">HR</option>
        </select>
        <button className="btn" type="submit">Search</button>
      </form>

      {questions.loading && !questions.data ? <Spinner /> : questions.error && !questions.data ? <ErrorState error={questions.error} onRetry={questions.reload} /> : questions.data.content.length === 0 ? (
        <EmptyState title="No questions match">Try a different search or filter.</EmptyState>
      ) : (
        <>
          <p className="muted small">{questions.data.totalElements} question{questions.data.totalElements === 1 ? '' : 's'}</p>
          <ul className="cards">{questions.data.content.map((q) => <QuestionCard key={q.id} question={q} onToggleBookmark={toggleBookmark} />)}</ul>
          <Pagination page={questions.data.page} totalPages={questions.data.totalPages} onChange={(page) => setFilters((f) => ({ ...f, page }))} />
        </>
      )}
    </>
  )
}
