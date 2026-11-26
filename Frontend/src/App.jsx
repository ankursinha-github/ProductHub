import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { Boxes } from 'lucide-react'
import AppLayout from './layouts/AppLayout'
import DashboardPage from './pages/DashboardPage'
import NotFoundPage from './pages/NotFoundPage'
import ProductDetailsPage from './pages/ProductDetailsPage'
import ProductEditorPage from './pages/ProductEditorPage'
import ProductsPage from './pages/ProductsPage'
import { ToastProvider } from './components/ui'
import { AuthProvider } from './contexts/AuthContext'
import useAuth from './hooks/useAuth'
import AuthPage from './pages/AuthPage'
import './App.css'

function RequireAuth() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="auth-loading"><div className="brand-mark"><Boxes size={21} /></div><span>Checking your session…</span></div>
  return user ? <Outlet /> : <Navigate to="/login" state={{ from: location }} replace />
}

function GuestOnly() {
  const { user, loading } = useAuth()
  if (loading) return <div className="auth-loading"><div className="brand-mark"><Boxes size={21} /></div><span>Checking your session…</span></div>
  return user ? <Navigate to="/" replace /> : <Outlet />
}

function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route element={<GuestOnly />}>
              <Route path="/login" element={<AuthPage mode="login" />} />
              <Route path="/signup" element={<AuthPage mode="signup" />} />
            </Route>
            <Route element={<RequireAuth />}>
              <Route element={<AppLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="products" element={<ProductsPage />} />
                <Route path="products/new" element={<ProductEditorPage mode="create" />} />
                <Route path="products/:id/edit" element={<ProductEditorPage mode="edit" />} />
                <Route path="products/:id" element={<ProductDetailsPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ToastProvider>
  )
}

export default App
