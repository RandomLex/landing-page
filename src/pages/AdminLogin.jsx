import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAdminAuth } from '../hooks/useStore'

export default function AdminLogin() {
  const { login, isAdmin } = useAdminAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  if (isAdmin) {
    navigate('/admin')
    return null
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    setTimeout(() => {
      const ok = login(password)
      setLoading(false)
      if (ok) navigate('/admin')
      else { setError('Incorrect password. Default is admin123'); setPassword('') }
    }, 400)
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#F5F5F5',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
    }}>
      <div style={{
        background: '#fff', borderRadius: 8, padding: '2.5rem',
        width: '100%', maxWidth: 400,
        boxShadow: '0 4px 24px rgba(0,0,0,0.1)',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#1B2033', letterSpacing: '-0.01em' }}>
            <span style={{ color: '#F47920' }}>E</span>PAM
          </div>
          <p style={{ color: '#4A4A4A', fontSize: '0.9rem', marginTop: '0.25rem' }}>Admin Portal</p>
        </div>

        <h1 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.25rem', color: '#1B2033' }}>
          Sign in
        </h1>
        <p style={{ color: '#888', fontSize: '0.875rem', marginBottom: '1.75rem' }}>
          Access the event management dashboard.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              placeholder="Enter admin password"
              value={password}
              onChange={e => { setPassword(e.target.value); setError('') }}
              autoFocus
              disabled={loading}
            />
          </div>

          {error && (
            <div style={{
              background: '#FFF5F5', border: '1px solid #FED7D7',
              borderRadius: 4, padding: '0.75rem 1rem',
              color: '#c53030', fontSize: '0.875rem', marginBottom: '1rem',
            }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn-primary"
            style={{ width: '100%', padding: '0.875rem', marginTop: '0.5rem' }}
            disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
          <Link to="/" style={{ color: '#888', fontSize: '0.875rem', textDecoration: 'none' }}>
            ← Back to landing page
          </Link>
        </div>

        <div style={{
          marginTop: '2rem', padding: '0.75rem', background: '#FFFBEB',
          border: '1px solid #FEF3C7', borderRadius: 4, fontSize: '0.8rem', color: '#92400E',
        }}>
          <strong>Demo:</strong> Default password is <code style={{ background: '#FEF3C7', padding: '1px 4px', borderRadius: 2 }}>admin123</code>
        </div>
      </div>
    </div>
  )
}
