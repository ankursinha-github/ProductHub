import { useState } from 'react'
import { LoaderCircle } from 'lucide-react'

const emptyProduct = {
  name: '',
  sku: '',
  description: '',
  category: '',
  price: '',
  quantity: '0',
  manufacturer: '',
  status: 'ACTIVE',
}

export default function ProductForm({ initialProduct, onSubmit, saving, submitLabel }) {
  const [values, setValues] = useState(() => ({
    ...emptyProduct,
    ...initialProduct,
    price: initialProduct?.price ?? '',
    quantity: initialProduct?.quantity ?? '0',
  }))
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setFormError('')
  }

  function validate() {
    const next = {}
    if (!values.name.trim()) next.name = 'Product name is required.'
    else if (values.name.length > 100) next.name = 'Use 100 characters or fewer.'
    if (!values.sku.trim()) next.sku = 'SKU is required.'
    else if (values.sku.length > 50) next.sku = 'Use 50 characters or fewer.'
    if (values.description.length > 500) next.description = 'Use 500 characters or fewer.'
    if (values.category.length > 100) next.category = 'Use 100 characters or fewer.'
    if (values.manufacturer.length > 150) next.manufacturer = 'Use 150 characters or fewer.'
    const price = Number(values.price)
    if (values.price === '' || !Number.isFinite(price)) next.price = 'Enter a valid price.'
    else if (price <= 0) next.price = 'Price must be greater than zero.'
    const quantity = Number(values.quantity)
    if (values.quantity === '' || !Number.isInteger(quantity)) next.quantity = 'Enter a whole number.'
    else if (quantity < 0) next.quantity = 'Quantity cannot be negative.'
    return next
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate()
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    setFormError('')
    const payload = {
      name: values.name.trim(),
      sku: values.sku.trim(),
      description: values.description.trim(),
      category: values.category.trim(),
      price: Number(values.price),
      quantity: Number(values.quantity),
      manufacturer: values.manufacturer.trim(),
      status: values.status,
    }

    try {
      await onSubmit(payload)
    } catch (error) {
      setErrors(error.fieldErrors || {})
      setFormError(error.message || 'Could not save product. Please try again.')
    }
  }

  const fieldClass = (name) => `form-field${errors[name] ? ' field-invalid' : ''}`

  return (
    <form className="product-form" onSubmit={handleSubmit} noValidate>
      {formError && <div className="form-alert" role="alert">{formError}</div>}
      <section className="form-section">
        <div className="form-section-heading">
          <div><h2>Product information</h2><p>Core details used to identify and organize this product.</p></div>
          <span className="required-note"><i>*</i> Required fields</span>
        </div>
        <div className="form-grid">
          <label className={fieldClass('name')}>
            <span>Product name <i>*</i></span>
            <input name="name" value={values.name} onChange={updateField} maxLength="100" placeholder="e.g. Wireless headphones" required aria-invalid={Boolean(errors.name)} />
            {errors.name && <small>{errors.name}</small>}
          </label>
          <label className={fieldClass('sku')}>
            <span>SKU <i>*</i></span>
            <input name="sku" value={values.sku} onChange={updateField} maxLength="50" placeholder="e.g. AUDIO-WH-001" required aria-invalid={Boolean(errors.sku)} />
            {errors.sku && <small>{errors.sku}</small>}
          </label>
          <label className={`form-field form-field-wide${errors.description ? ' field-invalid' : ''}`}>
            <span>Description</span>
            <textarea name="description" value={values.description} onChange={updateField} maxLength="500" rows="4" placeholder="Add a short product description" aria-invalid={Boolean(errors.description)} />
            <span className="field-meta">{errors.description || `${values.description.length}/500 characters`}</span>
          </label>
          <label className={fieldClass('category')}>
            <span>Category</span>
            <input name="category" value={values.category} onChange={updateField} maxLength="100" placeholder="e.g. Electronics" aria-invalid={Boolean(errors.category)} />
            {errors.category && <small>{errors.category}</small>}
          </label>
          <label className={fieldClass('manufacturer')}>
            <span>Manufacturer</span>
            <input name="manufacturer" value={values.manufacturer} onChange={updateField} maxLength="150" placeholder="e.g. Acme Inc." aria-invalid={Boolean(errors.manufacturer)} />
            {errors.manufacturer && <small>{errors.manufacturer}</small>}
          </label>
        </div>
      </section>

      <section className="form-section">
        <div className="form-section-heading">
          <div><h2>Pricing & inventory</h2><p>Set the current price and available stock.</p></div>
        </div>
        <div className="form-grid form-grid-three">
          <label className={fieldClass('price')}>
            <span>Price (INR) <i>*</i></span>
            <div className="input-prefix"><span>₹</span><input name="price" type="number" min="0.01" step="0.01" value={values.price} onChange={updateField} placeholder="0.00" required aria-invalid={Boolean(errors.price)} /></div>
            {errors.price && <small>{errors.price}</small>}
          </label>
          <label className={fieldClass('quantity')}>
            <span>Quantity <i>*</i></span>
            <input name="quantity" type="number" min="0" step="1" value={values.quantity} onChange={updateField} placeholder="0" required aria-invalid={Boolean(errors.quantity)} />
            {errors.quantity && <small>{errors.quantity}</small>}
          </label>
          <label className="form-field">
            <span>Status</span>
            <select name="status" value={values.status || 'ACTIVE'} onChange={updateField}>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </label>
        </div>
      </section>

      <div className="form-actions">
        <button className="button button-primary" type="submit" disabled={saving}>
          {saving && <LoaderCircle className="spinner" size={17} />}
          {saving ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
