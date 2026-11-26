import { useEffect, useState } from 'react'
import { ArrowLeft, CalendarDays, ClipboardList, Pencil, Package, Tag, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteProduct, fetchProduct, getApiError } from '../api/productApi'
import { ConfirmDialog, ErrorState, LoadingState, StatusBadge } from '../components/ui'
import useToast from '../hooks/useToast'
import { formatCurrency, formatDate } from '../utils/formatters'

function DetailItem({ label, children, icon: Icon }) {
  return (
    <div className="detail-item">
      <div className="detail-label">{Icon && <Icon size={15} />}{label}</div>
      <div className="detail-value">{children || '—'}</div>
    </div>
  )
}

export default function ProductDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const notify = useToast()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    fetchProduct(id, controller.signal)
      .then(setProduct)
      .catch((requestError) => {
        if (requestError.name !== 'CanceledError') setError(getApiError(requestError).message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [id])

  async function removeProduct() {
    setDeleting(true)
    try {
      await deleteProduct(id)
      notify('Product deleted.')
      navigate('/products', { replace: true })
    } catch (requestError) {
      notify(getApiError(requestError).message, 'error')
      setConfirming(false)
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return <LoadingState label="Loading product…" />
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />
  if (!product) return <ErrorState message="This product could not be found." />

  return (
    <div className="page-stack">
      <Link to="/products" className="back-link"><ArrowLeft size={16} /> Back to products</Link>
      <section className="panel detail-hero">
        <div className="detail-product-icon"><Package size={26} /></div>
        <div className="detail-product-main">
          <div className="eyebrow">PRODUCT #{product.id}</div>
          <h1>{product.name}</h1>
          <div className="detail-subtitle"><span className="sku-cell">{product.sku}</span><StatusBadge status={product.status} /></div>
        </div>
        <div className="detail-actions">
          <Link className="button button-secondary" to={`/products/${id}/edit`}><Pencil size={16} /> Edit product</Link>
          <button className="button button-danger-outline" type="button" onClick={() => setConfirming(true)}><Trash2 size={16} /><span>Delete</span></button>
        </div>
      </section>

      <div className="detail-grid">
        <section className="panel detail-panel detail-overview">
          <div className="panel-heading"><div><h2>Product overview</h2><p>Product information and inventory details</p></div></div>
          {product.description && <div className="detail-description"><span>Description</span><p>{product.description}</p></div>}
          <div className="detail-items-grid">
            <DetailItem label="Category" icon={Tag}>{product.category}</DetailItem>
            <DetailItem label="Manufacturer" icon={Package}>{product.manufacturer}</DetailItem>
            <DetailItem label="Price">{formatCurrency(product.price)}</DetailItem>
            <DetailItem label="Available quantity" icon={ClipboardList}>{product.quantity ?? 0} units</DetailItem>
          </div>
        </section>
        <aside className="panel detail-panel detail-metadata">
          <div className="panel-heading"><div><h2>Record details</h2><p>Catalog activity</p></div></div>
          <DetailItem label="Created" icon={CalendarDays}>{formatDate(product.createdAt)}</DetailItem>
          <DetailItem label="Last updated" icon={CalendarDays}>{formatDate(product.updatedAt)}</DetailItem>
          <div className="inventory-callout">
            <span className="inventory-callout-label">CURRENT STOCK</span>
            <strong>{Number(product.quantity || 0).toLocaleString('en-IN')}</strong>
            <span>units available</span>
          </div>
        </aside>
      </div>

      {confirming && <ConfirmDialog
        title="Delete this product?"
        message={`“${product.name}” will be permanently removed from your catalog. This action can’t be undone.`}
        busy={deleting}
        onCancel={() => setConfirming(false)}
        onConfirm={removeProduct}
      />}
    </div>
  )
}
