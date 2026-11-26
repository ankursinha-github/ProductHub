import api from './axiosInstance'

export async function fetchProducts(params = {}, signal) {
  const query = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null),
  )
  const { data } = await api.get('/products', { params: query, signal })
  if (!data || !Array.isArray(data.content) || typeof data.totalPages !== 'number') {
    throw new Error('The server returned an unexpected products response.')
  }
  return data
}

export async function fetchAllProducts(signal) {
  const firstPage = await fetchProducts({ page: 0, size: 100 }, signal)
  const products = [...firstPage.content]

  for (let page = 1; page < firstPage.totalPages; page += 1) {
    const result = await fetchProducts({ page, size: 100 }, signal)
    products.push(...result.content)
  }

  return products
}

export async function fetchProduct(id, signal) {
  const { data } = await api.get(`/products/${id}`, { signal })
  return data
}

export async function createProduct(product) {
  const { data } = await api.post('/products', product)
  return data
}

export async function updateProduct(id, product) {
  const { data } = await api.put(`/products/${id}`, product)
  return data
}

export async function deleteProduct(id) {
  await api.delete(`/products/${id}`)
}

export function getApiError(error) {
  const response = error?.response
  const data = response?.data
  const message = data?.message
    || (error?.code === 'ECONNABORTED'
      ? 'The server took too long to respond. Please try again.'
      : !response
        ? 'Unable to reach the backend. Check that it is running and try again.'
        : response.status >= 500
          ? 'The server encountered an error. Please try again.'
          : error?.message || 'Something went wrong.')

  return {
    status: response?.status,
    message,
    fieldErrors: data?.fieldErrors || {},
  }
}
