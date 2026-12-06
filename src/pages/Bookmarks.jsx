import { useState } from 'react'
import { Link } from 'react-router-dom'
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
import { getBookmarks, getWeakQuestions, setBookmark } from '../services/libraryService'

export default function Bookmarks() {
  useDocumentTitle('Bookmarks')
  const toast = useToast()
  const [tab, setTab] = useState('bookmarks')
  const [page, setPage] = useState(0)
  const { loading, data, error, reload } = useAsync(() => (tab === 'bookmarks' ? getBookmarks({ page, size: 10 }) : getWeakQuestions({ page, size: 10 })), [tab, page])

  const toggle = async (q) => {
    try {
      await setBookmark(q.id, !q.bookmarked)
      reload()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }
  const switchTab = (next) => { setTab(next); setPage(0) }

  return (
    <>
      <PageHeader title="Bookmarks and weak topics" />
      <div className="chips" role="tablist" aria-label="Saved questions">
        <button role="tab" aria-selected={tab === 'bookmarks'} className={`chip${tab === 'bookmarks' ? ' chip-active' : ''}`} onClick={() => switchTab('bookmarks')}>Bookmarked</button>
        <button role="tab" aria-selected={tab === 'weak'} className={`chip${tab === 'weak' ? ' chip-active' : ''}`} onClick={() => switchTab('weak')}>Weak topics</button>
      </div>
      {loading && !data ? <Spinner /> : error && !data ? <ErrorState error={error} onRetry={reload} /> : data.content.length === 0 ? (
        <EmptyState title={tab === 'bookmarks' ? 'No bookmarks yet' : 'No weak topics flagged'} action={<Link className="btn" to="/library">Browse the library</Link>}>
          {tab === 'bookmarks' ? 'Bookmark questions you want to revisit.' : 'Flag a question as a weak topic to find it quickly later.'}
        </EmptyState>
      ) : (
        <>
          <ul className="cards">{data.content.map((q) => <QuestionCard key={q.id} question={q} onToggleBookmark={toggle} />)}</ul>
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
    </>
  )
}
