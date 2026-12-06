import { Link } from 'react-router-dom'
import Badge from './Badge'

export default function QuestionCard({ question, onToggleBookmark }) {
  return (
    <li className="card row-card">
      <div>
        <h2 className="h3">
          <Link to={`/library/questions/${question.id}`}>{question.question}</Link>
        </h2>
        <p className="muted small">{question.categoryName}{question.topicTitle ? ` · ${question.topicTitle}` : ''}</p>
        <p>
          <Badge value={question.difficulty} /> <Badge value={question.questionType} />
          {question.completed && <Badge value="completed" kind="success" />}
          {question.weak && <Badge value="weak topic" kind="warning" />}
        </p>
      </div>
      {onToggleBookmark && (
        <div className="row-actions">
          <button className="btn btn-secondary" onClick={() => onToggleBookmark(question)} aria-pressed={question.bookmarked}>
            {question.bookmarked ? 'Remove bookmark' : 'Bookmark'}
          </button>
        </div>
      )}
    </li>
  )
}
