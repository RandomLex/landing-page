import { useState, useEffect, useCallback } from 'react'

const DEFAULT_BLOCKS = [
  {
    id: 'hero',
    type: 'hero',
    imageUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1920&q=80',
    title: 'EPAM Tech Summit 2025',
    subtitle: 'Join us for a day of innovation, technology, and collaboration',
    overlayOpacity: 0.45,
  },
  {
    id: 'details',
    type: 'text',
    html: `<h2>About the Event</h2><p>Join EPAM engineers, architects, and tech leaders for an immersive day of talks, workshops, and networking. Explore the latest trends in cloud, AI, and software engineering — and connect with the brightest minds in the industry.</p><ul><li><strong>Date:</strong> October 15, 2025</li><li><strong>Location:</strong> Warsaw, Poland — EPAM HQ</li><li><strong>Format:</strong> In-person &amp; Livestream</li></ul>`,
  },
  {
    id: 'cta',
    type: 'cta',
    html: `<h2>Reserve Your Spot</h2><p>Seats are limited. Register now to secure your place at the most anticipated EPAM engineering event of the year.</p>`,
    buttonLabel: 'Register Now',
    buttonAction: 'register',
  },
]

const STORAGE_KEYS = {
  blocks: 'epam_page_blocks',
  registrations: 'epam_registrations',
  adminPassword: 'epam_admin_password',
  adminSession: 'epam_admin_session',
}

function load(key, fallback) {
  try {
    const val = localStorage.getItem(key)
    return val ? JSON.parse(val) : fallback
  } catch {
    return fallback
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

// ── Blocks ──────────────────────────────────────────────
export function useBlocks() {
  const [blocks, setBlocks] = useState(() => load(STORAGE_KEYS.blocks, DEFAULT_BLOCKS))

  const persist = useCallback((updated) => {
    setBlocks(updated)
    save(STORAGE_KEYS.blocks, updated)
  }, [])

  const updateBlock = useCallback((id, patch) => {
    setBlocks(prev => {
      const next = prev.map(b => b.id === id ? { ...b, ...patch } : b)
      save(STORAGE_KEYS.blocks, next)
      return next
    })
  }, [])

  const addBlock = useCallback((type) => {
    const newBlock = type === 'image'
      ? { id: Date.now().toString(), type: 'image', imageUrl: '', caption: '' }
      : { id: Date.now().toString(), type: 'text', html: '<p>New content block. Click Edit to modify.</p>' }
    setBlocks(prev => {
      const next = [...prev, newBlock]
      save(STORAGE_KEYS.blocks, next)
      return next
    })
  }, [])

  const removeBlock = useCallback((id) => {
    setBlocks(prev => {
      const next = prev.filter(b => b.id !== id)
      save(STORAGE_KEYS.blocks, next)
      return next
    })
  }, [])

  const moveBlock = useCallback((id, direction) => {
    setBlocks(prev => {
      const idx = prev.findIndex(b => b.id === id)
      if (idx === -1) return prev
      const next = [...prev]
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1
      if (swapIdx < 0 || swapIdx >= next.length) return prev
      ;[next[idx], next[swapIdx]] = [next[swapIdx], next[idx]]
      save(STORAGE_KEYS.blocks, next)
      return next
    })
  }, [])

  const resetBlocks = useCallback(() => persist(DEFAULT_BLOCKS), [persist])

  return { blocks, updateBlock, addBlock, removeBlock, moveBlock, resetBlocks }
}

// ── Registrations ────────────────────────────────────────
export function useRegistrations() {
  const [registrations, setRegistrations] = useState(() => load(STORAGE_KEYS.registrations, []))

  const register = useCallback((email) => {
    const entry = { id: Date.now().toString(), email, timestamp: new Date().toISOString() }
    setRegistrations(prev => {
      const next = [...prev, entry]
      save(STORAGE_KEYS.registrations, next)
      return next
    })
    return entry
  }, [])

  const isRegistered = useCallback((email) => {
    return registrations.some(r => r.email.toLowerCase() === email.toLowerCase())
  }, [registrations])

  const exportCSV = useCallback(() => {
    const header = 'Email,Registered At\n'
    const rows = registrations.map(r => `${r.email},${new Date(r.timestamp).toLocaleString()}`).join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'registrations.csv'
    a.click()
    URL.revokeObjectURL(url)
  }, [registrations])

  const deleteRegistration = useCallback((id) => {
    setRegistrations(prev => {
      const next = prev.filter(r => r.id !== id)
      save(STORAGE_KEYS.registrations, next)
      return next
    })
  }, [])

  return { registrations, register, isRegistered, exportCSV, deleteRegistration }
}

// ── Admin Auth ───────────────────────────────────────────
export function useAdminAuth() {
  const [isAdmin, setIsAdmin] = useState(() => {
    return sessionStorage.getItem(STORAGE_KEYS.adminSession) === 'true'
  })

  const login = useCallback((password) => {
    const stored = localStorage.getItem(STORAGE_KEYS.adminPassword) || 'admin123'
    if (password === stored) {
      sessionStorage.setItem(STORAGE_KEYS.adminSession, 'true')
      setIsAdmin(true)
      return true
    }
    return false
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEYS.adminSession)
    setIsAdmin(false)
  }, [])

  const changePassword = useCallback((newPassword) => {
    localStorage.setItem(STORAGE_KEYS.adminPassword, newPassword)
  }, [])

  return { isAdmin, login, logout, changePassword }
}
