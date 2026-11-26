import { useCallback, useState } from 'react'
import { AlertCircle, Check, LoaderCircle, PackageOpen, X } from 'lucide-react'
import ToastContext from '../contexts/ToastContext'

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const notify = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random()}`
    setToasts((current) => [...current, { id, message, type }])
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
    }, 3800)
  }, [])

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-atomic="true">
        {toasts.map((toast) => (
          <div className={`toast toast-${toast.type}`} key={toast.id} role="status">
            {toast.type === 'error' ? <AlertCircle size={18} /> : <Check size={18} />}
            <span>{toast.message}</span>
            <button
              className="icon-button toast-close"
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))}
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function LoadingState({ label = 'Loading data…', compact = false }) {
  return (
    <div className={`loading-state${compact ? ' loading-compact' : ''}`} role="status">
      <LoaderCircle className="spinner" size={compact ? 20 : 28} />
      <span>{label}</span>
    </div>
  )
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><PackageOpen size={24} /></div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="error-state" role="alert">
      <AlertCircle size={20} />
      <div>
        <strong>Couldn’t load this data</strong>
        <p>{message}</p>
      </div>
      {onRetry && <button className="button button-secondary button-small" onClick={onRetry}>Try again</button>}
    </div>
  )
}

export function StatusBadge({ status }) {
  const normalized = status === 'INACTIVE' ? 'inactive' : 'active'
  return <span className={`status-badge status-${normalized}`}>{status || 'ACTIVE'}</span>
}

export function ConfirmDialog({ title, message, confirmLabel = 'Delete product', busy, onCancel, onConfirm }) {
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !busy) onCancel()
    }}>
      <section className="dialog-card" role="alertdialog" aria-modal="true" aria-labelledby="dialog-title">
        <div className="dialog-symbol"><AlertCircle size={22} /></div>
        <h2 id="dialog-title">{title}</h2>
        <p>{message}</p>
        <div className="dialog-actions">
          <button className="button button-secondary" type="button" onClick={onCancel} disabled={busy}>Cancel</button>
          <button className="button button-danger" type="button" onClick={onConfirm} disabled={busy}>
            {busy && <LoaderCircle className="spinner" size={16} />}
            {busy ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  )
}
