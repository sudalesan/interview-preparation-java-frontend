import { toISODate } from '../utils/format'

/** Simple accessible bar chart of planned versus completed minutes per day. */
export default function BarChart({ days, label }) {
  const max = Math.max(60, ...days.map((d) => d.plannedMinutes))
  const today = toISODate()
  return (
    <div className="chart" role="img" aria-label={label}>
      {days.map((d) => (
        <div key={d.date} className={`chart-col${d.date === today ? ' chart-today' : ''}`} title={`${d.date}: ${d.completedMinutes} of ${d.plannedMinutes} min`}>
          <div className="chart-bars">
            <div className="chart-bar chart-planned" style={{ height: `${(d.plannedMinutes / max) * 100}%` }} />
            <div className="chart-bar chart-done" style={{ height: `${(d.completedMinutes / max) * 100}%` }} />
          </div>
          <span className="chart-label">{new Date(`${d.date}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })}</span>
        </div>
      ))}
    </div>
  )
}
