import { ArrowLeft, SearchX } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="not-found-page">
      <div className="empty-icon"><SearchX size={25} /></div>
      <span className="eyebrow">404 · PAGE NOT FOUND</span>
      <h1>We can’t find that page</h1>
      <p>The page may have moved, or the address might be incorrect.</p>
      <Link to="/" className="button button-primary"><ArrowLeft size={16} /> Back to dashboard</Link>
    </div>
  )
}
