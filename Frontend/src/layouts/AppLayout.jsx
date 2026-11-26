import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Boxes, ChartNoAxesColumn, LogOut, Menu, Moon, PackagePlus, PanelLeftClose, Sun, X } from 'lucide-react'
import useAuth from '../hooks/useAuth'
import useToast from '../hooks/useToast'
import { getInitials } from '../utils/formatters'

const pageNames = {
  '/': 'Dashboard',
  '/products': 'Products',
  '/products/new': 'Add product',
}

function getPageTitle(pathname) {
  if (pageNames[pathname]) return pageNames[pathname]
  if (/\/products\/[^/]+\/edit$/.test(pathname)) return 'Edit product'
  if (/\/products\/[^/]+$/.test(pathname)) return 'Product details'
  return 'ProductHub'
}

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef(null)
  const location = useLocation()
  const navigate = useNavigate()
  const notify = useToast()
  const { user, theme, setTheme, logout } = useAuth()
  const pageTitle = getPageTitle(location.pathname)

  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    function closeProfile(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false)
    }
    document.addEventListener('mousedown', closeProfile)
    return () => document.removeEventListener('mousedown', closeProfile)
  }, [])

  async function handleLogout() {
    setProfileOpen(false)
    try {
      await logout()
    } catch {
      notify('Signed out locally, but the server could not confirm logout.', 'error')
    } finally {
      navigate('/login', { replace: true })
    }
  }

  return (
    <div className="app-shell">
      {menuOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={closeMenu} />}
      <aside className={`sidebar${menuOpen ? ' sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Boxes size={21} strokeWidth={2.2} /></div>
          <span>Product<span className="brand-light">Hub</span></span>
          <button className="icon-button mobile-close" onClick={closeMenu} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <NavLink end to="/" className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`} onClick={closeMenu}>
            <ChartNoAxesColumn size={18} /><span>Dashboard</span>
          </NavLink>
          <NavLink end to="/products" className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`} onClick={closeMenu}>
            <Boxes size={18} /><span>Products</span>
          </NavLink>
          <NavLink to="/products/new" className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`} onClick={closeMenu}>
            <PackagePlus size={18} /><span>Add product</span>
          </NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <div className="sidebar-note-icon"><PanelLeftClose size={16} /></div>
            <div><strong>Inventory, simplified</strong><span>Keep your catalog in sync.</span></div>
          </div>
          <div className="sidebar-foot">ProductHub <span>·</span> Inventory workspace</div>
        </div>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open navigation">
            <Menu size={21} />
          </button>
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-separator">/</span><strong>{pageTitle}</strong></div>
          <div className="topbar-right">
            <span className="connection-indicator"><i /> {user?.name || 'Inventory workspace'}</span>
            <div className="profile-wrap" ref={profileRef}>
              <button className={`profile-trigger${profileOpen ? ' profile-trigger-open' : ''}`} type="button" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen} aria-label="Open profile menu">
                <span className="avatar">{getInitials(user?.name)}</span>
                <span className="profile-trigger-name">{user?.name?.split(' ')[0]}</span>
              </button>
              {profileOpen && (
                <div className="profile-popover">
                  <div className="profile-user">
                    <span className="avatar profile-avatar">{getInitials(user?.name)}</span>
                    <div><strong>{user?.name}</strong><span>{user?.email}</span></div>
                  </div>
                  <div className="profile-divider" />
                  <div className="theme-setting">
                    <div className="theme-setting-label"><span>Appearance</span><small>Choose your theme</small></div>
                    <div className="theme-options" role="group" aria-label="Color theme">
                      <button type="button" className={theme === 'light' ? 'theme-option theme-option-active' : 'theme-option'} onClick={() => setTheme('light')} aria-pressed={theme === 'light'}><Sun size={14} /> Light</button>
                      <button type="button" className={theme === 'dark' ? 'theme-option theme-option-active' : 'theme-option'} onClick={() => setTheme('dark')} aria-pressed={theme === 'dark'}><Moon size={14} /> Dark</button>
                    </div>
                  </div>
                  <div className="profile-divider" />
                  <button className="profile-logout" type="button" onClick={handleLogout}><LogOut size={16} /> Sign out</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="page-content" key={location.pathname}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
