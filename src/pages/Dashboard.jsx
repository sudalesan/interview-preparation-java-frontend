import { Link } from 'react-router-dom'
import BarChart from '../components/BarChart'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import PageHeader from '../components/PageHeader'
import ProgressBar from '../components/ProgressBar'
import Spinner from '../components/Spinner'
import StatCard from '../components/StatCard'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getDashboard } from '../services/dashboardService'
import { daysLeftText, formatDateTime, minutesToText, percent } from '../utils/format'

export default function Dashboard() {
  useDocumentTitle('Dashboard')
  const { loading, data, error, reload } = useAsync(getDashboard, [])

  if (loading && !data) return <Spinner label="Loading your dashboard…" />
  if (error && !data) return <ErrorState error={error} onRetry={reload} />
  const d = data
  const today = d.today

  return (
    <>
      <PageHeader title={`Welcome back, ${d.fullName.split(' ')[0]}`} subtitle="Here is where your preparation stands today." />

      {d.nextInterview ? (
        <section className="card countdown" aria-labelledby="next-heading">
          <p className="muted small" id="next-heading">
            Next interview
          </p>
          <h2>
            {d.nextInterview.companyName}: {d.nextInterview.jobRole}
          </h2>
          <p className="countdown-value">{daysLeftText(d.nextInterview.daysLeft)}</p>
          <p className="muted">{formatDateTime(d.nextInterview.interviewAt)}</p>
          <Link className="btn btn-secondary" to={`/interviews/${d.nextInterview.id}`}>
            View details
          </Link>
        </section>
      ) : (
        <EmptyState title="No upcoming interviews" action={<Link className="btn" to="/interviews/new">Add an interview</Link>}>
          Add your next interview to see a countdown and build a study plan.
        </EmptyState>
      )}

      <div className="grid grid-4">
        <StatCard label="Total interviews" value={d.totalInterviews} />
        <StatCard label="Upcoming" value={d.upcomingInterviewCount} />
        <StatCard label="Completed tasks" value={d.completedTasks} />
        <StatCard label="Pending tasks" value={d.pendingTasks} hint={d.missedTasks ? `${d.missedTasks} missed` : undefined} />
        <StatCard label="Preparation" value={`${d.preparationPercent}%`} />
        <StatCard label="Learning streak" value={`${d.currentStreak} day${d.currentStreak === 1 ? '' : 's'}`} />
      </div>

      <div className="grid grid-2">
        <section className="card" aria-labelledby="today-heading">
          <h2 id="today-heading">Today</h2>
          {today.tasksTotal === 0 ? (
            <p className="muted">No tasks scheduled for today.</p>
          ) : (
            <>
              <p>
                {today.tasksCompleted} of {today.tasksTotal} tasks done ({minutesToText(today.completedMinutes)} of {minutesToText(today.plannedMinutes)})
              </p>
              <ProgressBar value={percent(today.completedMinutes, today.plannedMinutes)} label="Today's progress" />
            </>
          )}
          <Link className="btn btn-secondary" to="/daily">
            Open daily preparation
          </Link>
        </section>
        <section className="card" aria-labelledby="week-heading">
          <h2 id="week-heading">This week</h2>
          <BarChart days={d.weekly} label="Planned versus completed minutes for the last 7 days" />
          <p className="muted small">Light bars: planned minutes. Dark bars: completed minutes.</p>
        </section>
      </div>

      <div className="grid grid-2">
        <section className="card" aria-labelledby="upcoming-heading">
          <h2 id="upcoming-heading">Upcoming interviews</h2>
          {d.upcomingInterviews.length === 0 ? (
            <p className="muted">Nothing scheduled.</p>
          ) : (
            <ul className="list">
              {d.upcomingInterviews.map((i) => (
                <li key={i.id}>
                  <Link to={`/interviews/${i.id}`}>
                    {i.companyName} ({i.jobRole})
                  </Link>
                  <span className="muted small">
                    {daysLeftText(i.daysLeft)} · {formatDateTime(i.interviewAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="card" aria-labelledby="activity-heading">
          <h2 id="activity-heading">Recent activity</h2>
          {d.recentActivity.length === 0 ? (
            <p className="muted">Complete a task to see your activity here.</p>
          ) : (
            <ul className="list">
              {d.recentActivity.map((a, i) => (
                <li key={`${a.at}-${i}`}>
                  <span>{a.title}</span>
                  <span className="muted small">{formatDateTime(a.at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}
