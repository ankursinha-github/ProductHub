import { useCallback, useEffect, useMemo, useState } from 'react'
import { getCurrentUser, refreshCsrfToken, signIn, signOut, signUp } from '../api/authApi'
import AuthContext from './auth-context.js'

function readStoredTheme() {
  try {
    return window.localStorage.getItem('producthub-theme') === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [theme, setTheme] = useState(readStoredTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      window.localStorage.setItem('producthub-theme', theme)
    } catch {
      // Theme still applies for this session when storage is unavailable.
    }
  }, [theme])

  useEffect(() => {
    let active = true
    refreshCsrfToken()
      .then(() => getCurrentUser())
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (credentials) => {
    await refreshCsrfToken()
    const signedInUser = await signIn(credentials)
    setUser(signedInUser)
    return signedInUser
  }, [])

  const signup = useCallback(async (account) => {
    await refreshCsrfToken()
    return signUp(account)
  }, [])

  const logout = useCallback(async () => {
    try {
      await refreshCsrfToken()
      await signOut()
    } finally {
      setUser(null)
    }
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    theme,
    setTheme,
    login,
    signup,
    logout,
  }), [user, loading, theme, login, signup, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
