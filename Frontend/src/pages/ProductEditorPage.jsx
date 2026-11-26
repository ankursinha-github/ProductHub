import { useEffect, useState } from 'react'
import { ArrowLeft, PackageCheck } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createProduct, fetchProduct, getApiError, updateProduct } from '../api/productApi'
import ProductForm from '../components/ProductForm'
import { ErrorState, LoadingState } from '../components/ui'
import useToast from '../hooks/useToast'

export default function ProductEditorPage({ mode }) {
  const isEdit = mode === 'edit'
  const { id } = useParams()
  const navigate = useNavigate()
  const notify = useToast()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(isEdit)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isEdit) return undefined
    const controller = new AbortController()
    fetchProduct(id, controller.signal)
      .then(setProduct)
      .catch((error) => {
        if (error.name !== 'CanceledError') setLoadError(getApiError(error).message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [id, isEdit])

  async function save(payload) {
    setSaving(true)
    try {
      const saved = isEdit
        ? await updateProduct(id, payload)
        : await createProduct(payload)
      notify(isEdit ? 'Product changes saved.' : 'Product added to your catalog.')
      navigate(`/products/${saved.id}`, { replace: true })
    } catch (requestError) {
      const apiError = getApiError(requestError)
      throw Object.assign(new Error(apiError.message), apiError)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingState label="Loading product details…" />
  if (loadError) return <ErrorState message={loadError} onRetry={() => window.location.reload()} />
  if (isEdit && !product) return <ErrorState message="This product could not be found." />

  return (
    <div className="page-stack editor-page">
      <Link to={isEdit ? `/products/${id}` : '/products'} className="back-link"><ArrowLeft size={16} /> {isEdit ? 'Back to product' : 'Back to products'}</Link>
      <div className="page-heading editor-heading">
        <div>
          <div className="eyebrow">{isEdit ? 'PRODUCT SETTINGS' : 'NEW LISTING'}</div>
          <h1>{isEdit ? 'Edit product' : 'Add a product'}</h1>
          <p>{isEdit ? 'Update the details and inventory for this product.' : 'Add a new item to your product catalog.'}</p>
        </div>
        <div className="editor-heading-mark"><PackageCheck size={23} /></div>
      </div>
      <section className="panel editor-panel">
        <ProductForm
          initialProduct={product}
          onSubmit={save}
          saving={saving}
          submitLabel={isEdit ? 'Save changes' : 'Create product'}
        />
      </section>
    </div>
  )
}
