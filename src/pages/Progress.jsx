import BarChart from '../components/BarChart'
import ErrorState from '../components/ErrorState'
import PageHeader from '../components/PageHeader'
import ProgressBar from '../components/ProgressBar'
import Spinner from '../components/Spinner'
import StatCard from '../components/StatCard'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getProgress } from '../services/dashboardService'
import { formatDate, minutesToText, percent } from '../utils/format'

export default function Progress() {
  useDocumentTitle('Progress')
  const { loading, data, error, reload } = useAsync(getProgress, [])
  if (loading && !data) return <Spinner />
  if (error && !data) return <ErrorState error={error} onRetry={reload} />
  const p = data
  const activeDays = p.history.filter((d) => d.tasksCompleted > 0).slice().reverse()
  return (
    <>
      <PageHeader title="Progress" subtitle="Your study history and learning streaks." />
      <div className="grid grid-4">
        <StatCard label="Current streak" value={`${p.currentStreak} day${p.currentStreak === 1 ? '' : 's'}`} />
        <StatCard label="Longest streak" value={`${p.longestStreak} day${p.longestStreak === 1 ? '' : 's'}`} />
        <StatCard label="Tasks completed" value={p.totalCompletedTasks} />
        <StatCard label="Time studied" value={minutesToText(p.totalMinutesStudied)} />
        <StatCard label="Missed tasks" value={p.missedTasks} />
        <StatCard label="Questions completed" value={p.questionsCompleted} />
        <StatCard label="Bookmarks" value={p.bookmarks} />
        <StatCard label="Weak topics" value={p.weakQuestions} />
      </div>
      <section className="card" aria-labelledby="hist">
        <h2 id="hist">Last 14 days</h2>
        <BarChart days={p.history.slice(-14)} label="Planned versus completed minutes for the last 14 days" />
      </section>
      <section className="card" aria-labelledby="cats">
        <h2 id="cats">Question progress by subject</h2>
        <ul className="list">
          {p.categories.map((c) => (
            <li key={c.categoryId} className="stack">
              <span>{c.name} <span className="muted small">{c.completedQuestions} of {c.totalQuestions} done{c.weakQuestions ? ` · ${c.weakQuestions} weak` : ''}</span></span>
              <ProgressBar value={percent(c.completedQuestions, c.totalQuestions)} label={`${c.name} question progress`} />
            </li>
          ))}
        </ul>
      </section>
      <section className="card" aria-labelledby="days">
        <h2 id="days">Study history (last 30 days)</h2>
        {activeDays.length === 0 ? <p className="muted">Complete a task to start your history.</p> : (
          <ul className="list">{activeDays.map((d) => <li key={d.date}><span>{formatDate(d.date)}</span><span className="muted small">{d.tasksCompleted} of {d.tasksTotal} tasks · {minutesToText(d.completedMinutes)}</span></li>)}</ul>
        )}
      </section>
    </>
  )
}
