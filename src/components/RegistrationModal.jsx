import { useState } from 'react'
import { useRegistrations } from '../hooks/useStore'

export default function RegistrationModal({ onClose, onSuccess }) {
  const { register, isRegistered } = useRegistrations()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const validate = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    if (!validate(email)) { setError('Please enter a valid email address.'); return }
    if (isRegistered(email)) { setError('This email is already registered.'); return }
    setLoading(true)
    setTimeout(() => {
      register(email)
      setLoading(false)
      onSuccess(email)
    }, 600)
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ position: 'relative' }}>
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem'
          }}>
            <EpamLogoSmall />
          </div>
          <h2 style={{ fontSize: '1.5rem', color: '#1B2033' }}>Register for the Event</h2>
          <p style={{ color: '#4A4A4A', fontSize: '0.95rem', marginTop: '0.25rem' }}>
            Enter your email to secure your spot.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="reg-email">Email Address</label>
            <input
              id="reg-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => { setEmail(e.target.value); setError('') }}
              autoFocus
              disabled={loading}
            />
            {error && (
              <p style={{ color: '#c53030', fontSize: '0.85rem', marginTop: '0.4rem' }}>{error}</p>
            )}
          </div>
          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%', padding: '0.875rem' }}
            disabled={loading}
          >
            {loading ? 'Registering…' : 'Register Now'}
          </button>
        </form>

        <p style={{ fontSize: '0.8rem', color: '#888', marginTop: '1rem', textAlign: 'center' }}>
          Your email will only be used for event communications.
        </p>
      </div>
    </div>
  )
}

function EpamLogoSmall() {
  return (
    <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#1B2033', letterSpacing: '-0.01em' }}>
      <span style={{ color: '#39C077' }}>E</span>PAM
    </span>
  )
}
