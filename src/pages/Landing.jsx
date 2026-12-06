import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const FEATURES = [
  ['Personalised study plans', 'Tell us the interview date, your daily hours and your level. A rule-based scheduler builds a realistic day-by-day plan with revision and mock sessions.'],
  ['Learning library', 'Study notes and interview questions with answers for Java, Spring Boot, SQL, web development, DSA and HR rounds. Bookmark and track weak topics.'],
  ['Interview tracking', 'Keep every interview with company, role, date and notes, plus a countdown on your dashboard.'],
  ['Daily tracker and streaks', 'Tick off tasks, see missed work, reschedule in one click and keep your learning streak alive.'],
  ['Resume manager', 'Store a PDF resume privately, preview it and download it whenever you need it.'],
  ['Reminders', 'In-app reminders for upcoming interviews, daily study sessions and missed tasks.'],
]

export default function Landing() {
  useDocumentTitle('Prepare for your next interview')
  const { isAuthenticated } = useAuth()
  return (
    <div className="landing">
      <section className="hero">
        <h1>Prepare for your interview with a plan that fits your time</h1>
        <p className="lead">
          Built for college students, final-year students and freshers. Pick your interview date and subjects, and get a daily schedule you can actually follow.
        </p>
        <div className="hero-actions">
          <Link className="btn btn-lg" to={isAuthenticated ? '/study-plans/new' : '/register'}>
            {isAuthenticated ? 'Create a study plan' : 'Get started free'}
          </Link>
          {!isAuthenticated && (
            <Link className="btn btn-secondary btn-lg" to="/login">
              I already have an account
            </Link>
          )}
        </div>
      </section>
      <section aria-labelledby="features-heading">
        <h2 id="features-heading">Everything in one place</h2>
        <div className="grid grid-3">
          {FEATURES.map(([title, text]) => (
            <article key={title} className="card">
              <h3>{title}</h3>
              <p className="muted">{text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
