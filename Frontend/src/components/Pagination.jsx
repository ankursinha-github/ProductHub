import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, totalPages, totalElements, size, onPageChange, onSizeChange }) {
  const start = totalElements === 0 ? 0 : page * size + 1
  const end = Math.min((page + 1) * size, totalElements)

  return (
    <div className="pagination">
      <div className="pagination-summary">
        <span>Rows per page</span>
        <select aria-label="Rows per page" value={size} onChange={(event) => onSizeChange(Number(event.target.value))}>
          {[10, 25, 50, 100].map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
        <span className="pagination-range">{start}–{end} of {totalElements}</span>
      </div>
      <div className="pagination-controls">
        <span>Page {totalPages === 0 ? 0 : page + 1} of {totalPages}</span>
        <button className="icon-button" type="button" aria-label="Previous page" disabled={page <= 0} onClick={() => onPageChange(page - 1)}><ChevronLeft size={18} /></button>
        <button className="icon-button" type="button" aria-label="Next page" disabled={page + 1 >= totalPages} onClick={() => onPageChange(page + 1)}><ChevronRight size={18} /></button>
      </div>
    </div>
  )
}
