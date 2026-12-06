export default function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) return null
  return (
    <nav className="pagination" aria-label="Pagination">
      <button className="btn btn-secondary" onClick={() => onChange(page - 1)} disabled={page <= 0}>
        Previous
      </button>
      <span aria-live="polite">
        Page {page + 1} of {totalPages}
      </span>
      <button className="btn btn-secondary" onClick={() => onChange(page + 1)} disabled={page >= totalPages - 1}>
        Next
      </button>
    </nav>
  )
}
