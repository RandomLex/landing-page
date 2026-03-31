import { Link, useNavigate } from 'react-router-dom'
import { useAdminAuth } from '../hooks/useStore'

export default function Navbar({ showAdminBar = false }) {
  const { isAdmin, logout } = useAdminAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <Link to="/" className="epam-logo" style={{ textDecoration: 'none' }}>
        <span><span className="logo-e">E</span>PAM</span>
        <span style={{
          fontSize: '0.7rem', fontWeight: 400, opacity: 0.5,
          borderLeft: '1px solid rgba(255,255,255,0.3)',
          paddingLeft: '0.6rem', marginLeft: '0.25rem',
          letterSpacing: '0.1em', textTransform: 'uppercase',
        }}>Events</span>
      </Link>

      <div className="navbar-actions">
        {isAdmin ? (
          <>
            <span className="admin-badge">Admin</span>
            <Link to="/admin" style={{ color: '#ccc', fontSize: '0.9rem', textDecoration: 'none' }}>
              Dashboard
            </Link>
            <button
              onClick={handleLogout}
              style={{
                background: 'none', border: '1px solid rgba(255,255,255,0.3)',
                color: '#ccc', padding: '0.35rem 0.9rem', borderRadius: 4,
                fontSize: '0.875rem', cursor: 'pointer',
              }}
            >
              Log out
            </button>
          </>
        ) : (
          <Link
            to="/admin/login"
            style={{
              color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem',
              textDecoration: 'none',
            }}
          >
            Admin
          </Link>
        )}
      </div>
    </nav>
  )
}
