import { useState } from 'react'
import Badge from '../components/Badge'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import PageHeader from '../components/PageHeader'
import Pagination from '../components/Pagination'
import Spinner from '../components/Spinner'
import { useToast } from '../context/ToastContext'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { errorMessage } from '../services/api'
import { deleteNotification, listNotifications, markAllRead, markRead, markUnread } from '../services/notificationService'
import { formatDateTime } from '../utils/format'

export default function Notifications() {
  useDocumentTitle('Notifications')
  const toast = useToast()
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [page, setPage] = useState(0)
  const { loading, data, error, reload } = useAsync(() => listNotifications({ unreadOnly, page, size: 15 }), [unreadOnly, page])

  const act = async (fn, success) => {
    try {
      await fn()
      if (success) toast.success(success)
      reload()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  return (
    <>
      <PageHeader title="Notifications" actions={<button className="btn btn-secondary" onClick={() => act(markAllRead, 'All notifications marked as read.')}>Mark all as read</button>} />
      <div className="chips" role="group" aria-label="Filter notifications">
        <button className={`chip${!unreadOnly ? ' chip-active' : ''}`} aria-pressed={!unreadOnly} onClick={() => { setUnreadOnly(false); setPage(0) }}>All</button>
        <button className={`chip${unreadOnly ? ' chip-active' : ''}`} aria-pressed={unreadOnly} onClick={() => { setUnreadOnly(true); setPage(0) }}>Unread</button>
      </div>
      {loading && !data ? <Spinner /> : error && !data ? <ErrorState error={error} onRetry={reload} /> : data.content.length === 0 ? (
        <EmptyState title={unreadOnly ? 'No unread notifications' : 'No notifications yet'}>Reminders about interviews and study tasks will appear here.</EmptyState>
      ) : (
        <>
          <ul className="cards">
            {data.content.map((n) => (
              <li key={n.id} className={`card row-card${n.read ? '' : ' unread'}`}>
                <div>
                  <h2 className="h3">{n.title} {!n.read && <Badge value="new" kind="info" />}</h2>
                  <p>{n.message}</p>
                  <p className="muted small"><Badge value={n.type} /> {formatDateTime(n.createdAt)}</p>
                </div>
                <div className="row-actions">
                  <button className="btn btn-secondary btn-sm" onClick={() => act(() => (n.read ? markUnread(n.id) : markRead(n.id)))}>{n.read ? 'Mark unread' : 'Mark read'}</button>
                  <button className="btn btn-danger btn-sm" onClick={() => act(() => deleteNotification(n.id), 'Notification deleted.')}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
    </>
  )
}
