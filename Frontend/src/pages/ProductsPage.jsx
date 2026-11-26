import { useEffect, useState } from 'react'
import { Plus, RefreshCw, Search, SlidersHorizontal, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { deleteProduct, fetchProducts, getApiError } from '../api/productApi'
import Pagination from '../components/Pagination'
import ProductTable from '../components/ProductTable'
import { ConfirmDialog, ErrorState, LoadingState } from '../components/ui'
import useToast from '../hooks/useToast'

const SORT_OPTIONS = [
  ['createdAt', 'Date added'],
  ['name', 'Name'],
  ['sku', 'SKU'],
  ['category', 'Category'],
  ['price', 'Price'],
  ['quantity', 'Quantity'],
  ['manufacturer', 'Manufacturer'],
  ['status', 'Status'],
]

export default function ProductsPage() {
  const notify = useToast()
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [categoryInput, setCategoryInput] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [sortBy, setSortBy] = useState('createdAt')
  const [direction, setDirection] = useState('desc')
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim())
      setCategory(categoryInput.trim())
      setPage(0)
    }, 350)
    return () => window.clearTimeout(timer)
  }, [searchInput, categoryInput])

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    Promise.resolve()
      .then(() => {
        if (!active) return undefined
        setLoading(true)
        setError('')
        return fetchProducts({ search, category: category.trim(), status, page, size, sortBy, direction }, controller.signal)
      })
      .then((data) => {
        if (active && data) setResult(data)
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
  }, [search, category, status, page, size, sortBy, direction, reload])

  function clearFilters() {
    setSearchInput('')
    setSearch('')
    setCategoryInput('')
    setCategory('')
    setStatus('')
    setPage(0)
  }

  async function confirmDelete() {
    if (!selectedProduct) return
    setDeleting(true)
    try {
      await deleteProduct(selectedProduct.id)
      notify(`“${selectedProduct.name}” was deleted.`)
      setSelectedProduct(null)
      if (result?.content.length === 1 && page > 0) setPage((current) => current - 1)
      else setReload((current) => current + 1)
    } catch (requestError) {
      notify(getApiError(requestError).message, 'error')
    } finally {
      setDeleting(false)
    }
  }

  const hasFilters = Boolean(searchInput || categoryInput || status)

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <div className="eyebrow">CATALOG</div>
          <h1>Products</h1>
          <p>Manage and keep track of your product inventory.</p>
        </div>
        <Link to="/products/new" className="button button-primary"><Plus size={17} /> Add product</Link>
      </div>

      <section className="panel products-panel">
        <div className="products-toolbar">
          <div className="toolbar-search">
            <Search size={18} />
            <input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Search name or SKU…" aria-label="Search products by name or SKU" />
            {searchInput && <button className="search-clear" onClick={() => setSearchInput('')} aria-label="Clear search"><X size={15} /></button>}
          </div>
          <div className="toolbar-filters">
            <label className="filter-control category-control">
              <span className="sr-only">Filter by category</span>
              <SlidersHorizontal size={16} />
              <input value={categoryInput} onChange={(event) => setCategoryInput(event.target.value)} placeholder="Category" aria-label="Filter by category" />
            </label>
            <label className="filter-control">
              <span className="sr-only">Filter by status</span>
              <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(0) }} aria-label="Filter by status">
                <option value="">All status</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </label>
            <label className="filter-control sort-control">
              <span className="sr-only">Sort products by</span>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort products by">
                {SORT_OPTIONS.map(([value, label]) => <option value={value} key={value}>Sort: {label}</option>)}
              </select>
            </label>
            <label className="filter-control direction-control">
              <span className="sr-only">Sort direction</span>
              <select value={direction} onChange={(event) => setDirection(event.target.value)} aria-label="Sort direction">
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
            </label>
            <button className="icon-button refresh-button" type="button" onClick={() => setReload((current) => current + 1)} aria-label="Refresh products" title="Refresh products"><RefreshCw size={17} /></button>
          </div>
        </div>

        {hasFilters && (
          <div className="filter-summary">
            <span>Filtered results</span>
            <button className="text-link" type="button" onClick={clearFilters}>Clear filters <X size={14} /></button>
          </div>
        )}

        {loading ? <LoadingState label="Loading products…" compact />
          : error ? <ErrorState message={error} onRetry={() => setReload((current) => current + 1)} />
            : <>
              <div className="table-caption">
                <span>{result?.totalElements ?? 0} {result?.totalElements === 1 ? 'product' : 'products'}</span>
                {status && <span className="filter-pill">{status.toLowerCase()}</span>}
              </div>
              <ProductTable products={result?.content || []} onDelete={setSelectedProduct} />
              {result && <Pagination
                page={result.page}
                totalPages={result.totalPages}
                totalElements={result.totalElements}
                size={result.size}
                onPageChange={setPage}
                onSizeChange={(nextSize) => { setSize(nextSize); setPage(0) }}
              />}
            </>}
      </section>

      {selectedProduct && <ConfirmDialog
        title="Delete this product?"
        message={`“${selectedProduct.name}” will be permanently removed from your catalog. This action can’t be undone.`}
        busy={deleting}
        onCancel={() => setSelectedProduct(null)}
        onConfirm={confirmDelete}
      />}
    </div>
  )
}
