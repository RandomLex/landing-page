import { useState } from 'react'
import Navbar from '../components/Navbar'
import RegistrationModal from '../components/RegistrationModal'
import Toast from '../components/Toast'
import { useBlocks, useRegistrations } from '../hooks/useStore'

export default function LandingPage() {
  const { blocks } = useBlocks()
  const [showModal, setShowModal] = useState(false)
  const [toast, setToast] = useState(null)

  const openRegister = () => setShowModal(true)
  const handleSuccess = (email) => {
    setShowModal(false)
    setToast({ message: `✓ Registered! We'll be in touch at ${email}`, type: 'success' })
  }

  return (
    <>
      <Navbar />
      <main className="page-content">
        {blocks.map(block => (
          <BlockView key={block.id} block={block} onRegister={openRegister} />
        ))}

        <InlineRegSection onSuccess={handleSuccess} />

        <footer style={{
          background: '#111828', color: 'rgba(255,255,255,0.45)',
          padding: '2rem 1rem', textAlign: 'center', fontSize: '0.85rem',
        }}>
          © {new Date().getFullYear()} EPAM Systems, Inc. All rights reserved.
        </footer>
      </main>

      {showModal && (
        <RegistrationModal onClose={() => setShowModal(false)} onSuccess={handleSuccess} />
      )}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  )
}

function BlockView({ block, onRegister }) {
  if (block.type === 'hero')  return <HeroBlock  block={block} onRegister={onRegister} />
  if (block.type === 'text')  return <TextBlock  block={block} />
  if (block.type === 'cta')   return <CtaBlock   block={block} onRegister={onRegister} />
  if (block.type === 'image') return <ImageBlock block={block} />
  return null
}

function HeroBlock({ block, onRegister }) {
  const hasBg = Boolean(block.imageUrl)
  return (
    <section style={{
      position: 'relative', minHeight: '85vh',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: hasBg
        ? `url(${block.imageUrl}) center/cover no-repeat`
        : 'linear-gradient(135deg, #1B2033 0%, #2d3456 100%)',
      color: '#fff', textAlign: 'center', padding: '6rem 1.5rem 4rem',
    }}>
      {hasBg && (
        <div style={{
          position: 'absolute', inset: 0,
          background: `rgba(0,0,0,${block.overlayOpacity ?? 0.45})`,
        }} />
      )}
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 760, width: '100%' }}>
        <span style={{
          display: 'inline-block', background: '#F47920',
          fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.12em',
          textTransform: 'uppercase', padding: '0.3rem 0.85rem', borderRadius: 3, marginBottom: '1.5rem',
        }}>EPAM Event</span>
        <h1 style={{
          fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 800,
          lineHeight: 1.15, marginBottom: '1rem',
          textShadow: '0 2px 8px rgba(0,0,0,0.3)',
        }}>{block.title}</h1>
        <p style={{
          fontSize: 'clamp(1rem, 2vw, 1.25rem)', opacity: 0.88,
          maxWidth: 600, margin: '0 auto 2.5rem',
        }}>{block.subtitle}</p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={onRegister}
            style={{ fontSize: '1.05rem', padding: '0.875rem 2.5rem' }}>
            Register Now
          </button>
          <a href="#register" className="btn-secondary"
            style={{ display: 'inline-block', padding: '0.875rem 2rem', border: '2px solid rgba(255,255,255,0.5)', color: '#fff', borderRadius: 4, fontWeight: 600, fontSize: '1rem', textDecoration: 'none' }}>
            Learn More
          </a>
        </div>
      </div>
    </section>
  )
}

function TextBlock({ block }) {
  return (
    <section style={{ padding: '5rem 1.5rem' }}>
      <div style={{ maxWidth: 860, margin: '0 auto' }}>
        <div dangerouslySetInnerHTML={{ __html: block.html }}
          style={{ fontSize: '1.05rem', lineHeight: 1.85, color: '#1B2033' }} />
      </div>
    </section>
  )
}

function CtaBlock({ block, onRegister }) {
  return (
    <section style={{ background: '#F5F5F5', padding: '5rem 1.5rem', textAlign: 'center' }}>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        <div dangerouslySetInnerHTML={{ __html: block.html }}
          style={{ fontSize: '1.05rem', lineHeight: 1.8, marginBottom: '2rem', color: '#1B2033' }} />
        <button className="btn-primary" onClick={onRegister}
          style={{ fontSize: '1rem', padding: '0.875rem 2.2rem' }}>
          {block.buttonLabel || 'Register Now'}
        </button>
      </div>
    </section>
  )
}

function ImageBlock({ block }) {
  if (!block.imageUrl) return null
  return (
    <section style={{ width: '100%', lineHeight: 0 }}>
      <img src={block.imageUrl} alt={block.caption || ''}
        style={{ width: '100%', maxHeight: 520, objectFit: 'cover', display: 'block' }} />
      {block.caption && (
        <p style={{ textAlign: 'center', fontSize: '0.875rem', color: '#888', padding: '0.75rem 1rem', background: '#f9f9f9', lineHeight: 1.5 }}>
          {block.caption}
        </p>
      )}
    </section>
  )
}

function InlineRegSection({ onSuccess }) {
  const { register, isRegistered } = useRegistrations()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const validate = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    if (!validate(email)) { setError('Please enter a valid email.'); return }
    if (isRegistered(email)) { setError('This email is already registered.'); return }
    setLoading(true)
    setTimeout(() => {
      register(email)
      setLoading(false)
      setDone(true)
      onSuccess(email)
    }, 600)
  }

  return (
    <section id="register" style={{
      background: 'linear-gradient(135deg, #1B2033 0%, #2d3456 100%)',
      padding: '5rem 1.5rem', textAlign: 'center',
    }}>
      <div style={{ maxWidth: 520, margin: '0 auto' }}>
        <p style={{
          color: '#F47920', fontWeight: 700, fontSize: '0.8rem',
          letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '0.75rem',
        }}>Don't miss out</p>
        <h2 style={{ color: '#fff', fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', marginBottom: '0.75rem' }}>
          Secure Your Spot Today
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.65)', marginBottom: '2rem' }}>
          Enter your email address to register for the event.
        </p>

        {done ? (
          <div style={{
            background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: 8, padding: '1.5rem', color: '#fff',
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>✓</div>
            <p style={{ fontWeight: 600 }}>You're registered!</p>
            <p style={{ fontSize: '0.9rem', opacity: 0.75, marginTop: '0.25rem' }}>{email}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={e => { setEmail(e.target.value); setError('') }}
              disabled={loading}
              style={{
                flex: '1 1 240px', padding: '0.875rem 1rem',
                border: '1.5px solid rgba(255,255,255,0.25)',
                background: 'rgba(255,255,255,0.08)', color: '#fff',
                borderRadius: 4, outline: 'none', fontSize: '1rem',
              }}
            />
            <button type="submit" className="btn-primary" disabled={loading}
              style={{ flex: '0 0 auto', padding: '0.875rem 1.75rem', whiteSpace: 'nowrap' }}>
              {loading ? 'Registering…' : 'Register Now'}
            </button>
          </form>
        )}
        {error && <p style={{ color: '#fc8181', fontSize: '0.875rem', marginTop: '0.5rem' }}>{error}</p>}
      </div>
    </section>
  )
}
