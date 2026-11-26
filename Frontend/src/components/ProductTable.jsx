import { Eye, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatCurrency, formatDate } from '../utils/formatters'
import { EmptyState, StatusBadge } from './ui'

export default function ProductTable({ products, onDelete }) {
  if (!products.length) {
    return (
      <EmptyState
        title="No products found"
        description="Try adjusting your search or filters, or add your first product."
        action={<Link className="button button-primary" to="/products/new">Add product</Link>}
      />
    )
  }

  return (
    <div className="table-scroll">
      <table className="product-table">
        <thead>
          <tr>
            <th>PRODUCT</th>
            <th>SKU</th>
            <th>CATEGORY</th>
            <th>PRICE</th>
            <th>QUANTITY</th>
            <th>MANUFACTURER</th>
            <th>STATUS</th>
            <th>CREATED</th>
            <th><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>
                <Link className="product-name-link" to={`/products/${product.id}`}>{product.name}</Link>
                <span className="product-id">ID: {product.id}</span>
              </td>
              <td className="sku-cell">{product.sku}</td>
              <td>{product.category || '—'}</td>
              <td className="price-cell">{formatCurrency(product.price)}</td>
              <td><span className={`quantity-value${Number(product.quantity) === 0 ? ' quantity-zero' : ''}`}>{product.quantity ?? 0}</span></td>
              <td>{product.manufacturer || '—'}</td>
              <td><StatusBadge status={product.status} /></td>
              <td className="date-cell">{formatDate(product.createdAt)}</td>
              <td>
                <div className="row-actions">
                  <Link className="icon-button" to={`/products/${product.id}`} aria-label={`View ${product.name}`} title="View product"><Eye size={16} /></Link>
                  <Link className="icon-button" to={`/products/${product.id}/edit`} aria-label={`Edit ${product.name}`} title="Edit product"><Pencil size={16} /></Link>
                  <button className="icon-button action-delete" type="button" onClick={() => onDelete(product)} aria-label={`Delete ${product.name}`} title="Delete product"><Trash2 size={16} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
