import api, { setCsrfToken } from './axiosInstance'

export async function refreshCsrfToken() {
  const { data } = await api.get('/auth/csrf')
  if (!data || typeof data.token !== 'string') {
    throw new Error('The server did not provide a CSRF token.')
  }
  setCsrfToken(data.token)
}

export async function getCurrentUser() {
  const { data } = await api.get('/auth/me')
  return data
}

export async function signIn(credentials) {
  const { data } = await api.post('/auth/login', credentials)
  return data
}

export async function signUp(account) {
  const { data } = await api.post('/auth/signup', account)
  return data
}

export async function signOut() {
  await api.post('/auth/logout')
}
