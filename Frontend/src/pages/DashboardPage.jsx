import { useEffect, useMemo, useState } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Boxes, CircleCheck, Package, Plus, Warehouse } from 'lucide-react'
import { Link } from 'react-router-dom'
import { fetchAllProducts, getApiError } from '../api/productApi'
import { EmptyState, ErrorState, LoadingState } from '../components/ui'
import { formatDate } from '../utils/formatters'

function StatCard({ label, value, note, icon: Icon, tone }) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <div className={`stat-icon stat-icon-${tone}`}><Icon size={19} /></div>
      </div>
      <strong className="stat-number">{value}</strong>
      <span className="stat-note">{note}</span>
    </article>
  )
}

export default function DashboardPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    Promise.resolve()
      .then(() => {
        if (!active) return undefined
        setLoading(true)
        setError('')
        return fetchAllProducts(controller.signal)
      })
      .then((data) => {
        if (active && data) setProducts(data)
      })
      .catch((requestError) => {
        if (requestError.name !== 'CanceledError') setError(getApiError(requestError).message)
      })
      .finally(() => {
        if (active && !controller.signal.aborted) setLoading(false)
      })
    return () => {
      active = false
      controller.abort()
    }
  }, [reload])

  const stats = useMemo(() => ({
    total: products.length,
    active: products.filter((product) => product.status !== 'INACTIVE').length,
    inactive: products.filter((product) => product.status === 'INACTIVE').length,
    quantity: products.reduce((sum, product) => sum + (Number(product.quantity) || 0), 0),
  }), [products])

  const recentProducts = useMemo(() => [...products]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5), [products])

  if (loading) return <LoadingState label="Loading your inventory…" />
  if (error) return <ErrorState message={error} onRetry={() => setReload((value) => value + 1)} />

  return (
    <div className="page-stack">
      <div className="page-heading dashboard-heading">
        <div>
          <div className="eyebrow">OVERVIEW</div>
          <h1>Good to see you</h1>
          <p>Here’s what’s happening with your product inventory.</p>
        </div>
        <Link to="/products/new" className="button button-primary"><Plus size={17} /> Add product</Link>
      </div>

      <section className="stats-grid" aria-label="Inventory statistics">
        <StatCard label="Total products" value={stats.total.toLocaleString('en-IN')} note="Across your catalog" icon={Package} tone="indigo" />
        <StatCard label="Active products" value={stats.active.toLocaleString('en-IN')} note="Available in your catalog" icon={CircleCheck} tone="green" />
        <StatCard label="Inactive products" value={stats.inactive.toLocaleString('en-IN')} note="Not currently active" icon={Boxes} tone="amber" />
        <StatCard label="Units in stock" value={stats.quantity.toLocaleString('en-IN')} note="Combined inventory quantity" icon={Warehouse} tone="blue" />
      </section>

      <section className="dashboard-lower">
        <div className="panel recent-panel">
          <div className="panel-heading">
            <div><h2>Recently added</h2><p>Your latest additions to the catalog</p></div>
            <Link to="/products" className="text-link">View all <ArrowRight size={16} /></Link>
          </div>
          {recentProducts.length ? (
            <div className="recent-list">
              {recentProducts.map((product) => (
                <Link to={`/products/${product.id}`} className="recent-item" key={product.id}>
                  <div className="recent-product-icon"><Package size={18} /></div>
                  <div className="recent-product-copy">
                    <strong>{product.name}</strong>
                    <span>{product.sku} <i>·</i> {product.category || 'Uncategorized'}</span>
                  </div>
                  <div className="recent-product-date">
                    <span>{formatDate(product.createdAt)}</span>
                    {Number(product.quantity) > 0
                      ? <ArrowUpRight size={16} className="recent-up" />
                      : <ArrowDownRight size={16} className="recent-down" />}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState title="Your catalog is ready" description="Add a product to start tracking your inventory." action={<Link className="button button-primary" to="/products/new">Add first product</Link>} />
          )}
        </div>
        <aside className="quick-card">
          <div className="quick-card-icon"><Boxes size={21} /></div>
          <span className="eyebrow">QUICK ACTION</span>
          <h2>Keep your catalog up to date</h2>
          <p>Add new products or review what’s already in your inventory.</p>
          <Link className="button button-primary quick-action" to="/products/new"><Plus size={17} /> Add a product</Link>
          <Link className="quick-secondary" to="/products">Browse all products <ArrowRight size={15} /></Link>
        </aside>
      </section>
    </div>
  )
}
