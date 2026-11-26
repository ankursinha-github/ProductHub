import { useState } from 'react'
import { ArrowRight, Boxes, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { getApiError } from '../api/productApi'
import useAuth from '../hooks/useAuth'

export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup'
  const { user, loading, login, signup } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState(location.state?.email || '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const destination = location.state?.from?.pathname || '/'

  if (!loading && user) return <Navigate to="/" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setFieldErrors({})
    const nextErrors = {}
    if (isSignup && !name.trim()) nextErrors.name = 'Enter your name.'
    if (isSignup && name.trim().length > 100) nextErrors.name = 'Name must be 100 characters or fewer.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (password.length < (isSignup ? 8 : 1)) nextErrors.password = isSignup ? 'Use at least 8 characters.' : 'Enter your password.'
    if (password.length > 72) nextErrors.password = 'Password must be 72 characters or fewer.'
    if (Object.keys(nextErrors).length) {
      setFieldErrors(nextErrors)
      return
    }

    setBusy(true)
    try {
      if (isSignup) {
        await signup({ name: name.trim(), email: email.trim(), password })
        navigate('/login', { replace: true, state: { email: email.trim(), registered: true } })
      } else {
        await login({ email: email.trim(), password })
        navigate(destination, { replace: true })
      }
    } catch (requestError) {
      const apiError = getApiError(requestError)
      setError(apiError.message)
      setFieldErrors(apiError.fieldErrors || {})
    } finally {
      setBusy(false)
    }
  }

  const fieldClass = (field) => `auth-field${fieldErrors[field] ? ' auth-field-invalid' : ''}`

  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <Link to="/login" className="brand auth-brand">
          <div className="brand-mark"><Boxes size={21} strokeWidth={2.2} /></div>
          <span>Product<span className="brand-light">Hub</span></span>
        </Link>
        <div className="auth-pitch">
          <div className="auth-pitch-tag"><span /> INVENTORY WORKSPACE</div>
          <h1>Everything in<br />its right place.</h1>
          <p>One clear view of your products, stock, and catalog—so you can focus on what’s next.</p>
          <div className="auth-pitch-rule" />
          <div className="auth-pitch-foot"><Boxes size={17} /> A calmer way to manage your inventory</div>
        </div>
        <span className="auth-aside-foot">ProductHub <i>·</i> Inventory management</span>
      </aside>

      <main className="auth-main">
        <div className="auth-mobile-brand">
          <div className="brand-mark"><Boxes size={19} /></div>
          <span>Product<span className="brand-light">Hub</span></span>
        </div>
        <section className="auth-card">
          <div className="auth-card-eyebrow">{isSignup ? 'CREATE YOUR ACCOUNT' : 'WELCOME BACK'}</div>
          <h2>{isSignup ? 'Create your account' : 'Sign in to ProductHub'}</h2>
          <p className="auth-subtitle">
            {isSignup ? 'Set up your workspace and start managing your products.' : 'Enter your details to access your inventory.'}
          </p>
          {!isSignup && location.state?.registered && (
            <div className="auth-success" role="status">Account created. Sign in with your new credentials.</div>
          )}
          {error && <div className="auth-error" role="alert">{error}</div>}
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {isSignup && (
              <label className={fieldClass('name')}>
                <span>Full name</span>
                <div className="auth-input-wrap"><UserRound size={17} /><input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" aria-invalid={Boolean(fieldErrors.name)} /></div>
                {fieldErrors.name && <small>{fieldErrors.name}</small>}
              </label>
            )}
            <label className={fieldClass('email')}>
              <span>Email address</span>
              <div className="auth-input-wrap"><Mail size={17} /><input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" aria-invalid={Boolean(fieldErrors.email)} /></div>
              {fieldErrors.email && <small>{fieldErrors.email}</small>}
            </label>
            <label className={fieldClass('password')}>
              <span>Password</span>
              <div className="auth-input-wrap"><LockKeyhole size={17} /><input type={showPassword ? 'text' : 'password'} autoComplete={isSignup ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isSignup ? 'At least 8 characters' : 'Enter your password'} aria-invalid={Boolean(fieldErrors.password)} /><button className="password-toggle" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
              {fieldErrors.password && <small>{fieldErrors.password}</small>}
              {isSignup && <small className="password-hint">Use at least 8 characters. Your password is stored securely as a hash.</small>}
            </label>
            <button className="button button-primary auth-submit" type="submit" disabled={busy || loading}>
              {busy ? <LoaderCircle className="spinner" size={17} /> : null}
              {busy ? (isSignup ? 'Creating account…' : 'Signing in…') : (isSignup ? 'Create account' : 'Sign in')}
              {!busy && <ArrowRight size={16} />}
            </button>
          </form>
          <div className="auth-switch">
            {isSignup ? 'Already have an account?' : 'New to ProductHub?'}
            {' '}
            <Link to={isSignup ? '/login' : '/signup'}>{isSignup ? 'Sign in' : 'Create an account'}</Link>
          </div>
          <div className="auth-secure-note"><LockKeyhole size={13} /> Your account is protected with secure sign-in.</div>
        </section>
        <div className="auth-main-foot">© {new Date().getFullYear()} ProductHub <span>·</span> Built for better inventory management</div>
      </main>
    </div>
  )
}
