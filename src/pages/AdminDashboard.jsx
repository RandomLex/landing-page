import { useState, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useBlocks, useRegistrations, useAdminAuth } from '../hooks/useStore'
import WysiwygEditor from '../components/WysiwygEditor'
import Toast from '../components/Toast'

const TABS = ['Page Editor', 'Registrations', 'Settings']

export default function AdminDashboard() {
  const { isAdmin, logout, changePassword } = useAdminAuth()
  const navigate = useNavigate()

  if (!isAdmin) {
    navigate('/admin/login')
    return null
  }

  const [activeTab, setActiveTab] = useState('Page Editor')
  const [toast, setToast] = useState(null)
  const showToast = (message, type = 'success') => setToast({ message, type })

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <div style={{ minHeight: '100vh', background: '#F5F5F5', fontFamily: 'var(--epam-font)' }}>
      {/* Top bar */}
      <header style={{
        background: '#1B2033', color: '#fff', height: 60,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 2rem', position: 'sticky', top: 0, zIndex: 50,
        boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <span style={{ fontWeight: 800, fontSize: '1.3rem', letterSpacing: '-0.01em' }}>
            <span style={{ color: '#39C077' }}>E</span>PAM
          </span>
          <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem' }}>Admin Dashboard</span>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <Link to="/" target="_blank" style={{ color: '#39C077', fontSize: '0.875rem', textDecoration: 'none' }}>
            View Page ↗
          </Link>
          <button onClick={handleLogout} style={{
            background: 'none', border: '1px solid rgba(255,255,255,0.25)',
            color: 'rgba(255,255,255,0.75)', padding: '0.35rem 0.9rem',
            borderRadius: 4, fontSize: '0.875rem', cursor: 'pointer',
          }}>
            Log out
          </button>
        </div>
      </header>

      {/* Tab navigation */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e0e0e0' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 2rem', display: 'flex', gap: 0 }}>
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              background: 'none', border: 'none', padding: '1rem 1.25rem',
              fontWeight: activeTab === tab ? 700 : 400,
              color: activeTab === tab ? '#39C077' : '#4A4A4A',
              borderBottom: activeTab === tab ? '2px solid #39C077' : '2px solid transparent',
              cursor: 'pointer', fontSize: '0.9rem', transition: 'color 0.15s',
            }}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem' }}>
        {activeTab === 'Page Editor'   && <PageEditorTab showToast={showToast} />}
        {activeTab === 'Registrations' && <RegistrationsTab showToast={showToast} />}
        {activeTab === 'Settings'      && <SettingsTab showToast={showToast} changePassword={changePassword} />}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}

// ─── Page Editor ─────────────────────────────────────────────────────────────
function PageEditorTab({ showToast }) {
  const { blocks, updateBlock, addBlock, removeBlock, moveBlock, resetBlocks } = useBlocks()
  const [editingId, setEditingId] = useState(null)

  const handleSave = (id) => {
    setEditingId(null)
    showToast('Block saved.')
  }

  const handleAdd = (type) => {
    addBlock(type)
    showToast(`Added ${type} block.`)
  }

  const handleDelete = (id, type) => {
    if (['hero', 'details', 'cta'].includes(id)) {
      if (!confirm('This is a core block. Are you sure you want to delete it?')) return
    }
    removeBlock(id)
    showToast('Block deleted.')
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1B2033' }}>Page Blocks</h2>
          <p style={{ color: '#888', fontSize: '0.875rem' }}>{blocks.length} block{blocks.length !== 1 ? 's' : ''}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button className="btn-ghost" onClick={() => handleAdd('text')}>+ Text Block</button>
          <button className="btn-ghost" onClick={() => handleAdd('image')}>+ Image Block</button>
          <button onClick={() => { if (confirm('Reset all blocks to defaults?')) { resetBlocks(); showToast('Reset to defaults.') } }}
            style={{ background: 'none', border: '1px solid #e0e0e0', color: '#888', padding: '0.5rem 1rem', borderRadius: 4, fontSize: '0.875rem', cursor: 'pointer' }}>
            Reset
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {blocks.map((block, idx) => (
          <BlockCard
            key={block.id}
            block={block}
            idx={idx}
            total={blocks.length}
            editing={editingId === block.id}
            onEdit={() => setEditingId(block.id)}
            onSave={() => handleSave(block.id)}
            onCancel={() => setEditingId(null)}
            onDelete={() => handleDelete(block.id, block.type)}
            onMove={dir => moveBlock(block.id, dir)}
            onUpdate={patch => updateBlock(block.id, patch)}
          />
        ))}
      </div>
    </div>
  )
}

function BlockCard({ block, idx, total, editing, onEdit, onSave, onCancel, onDelete, onMove, onUpdate }) {
  const LABEL = { hero: '🖼 Hero / Header', text: '📝 Text Block', cta: '🔘 CTA Block', image: '📷 Image Block' }
  const fileRef = useRef(null)

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => onUpdate({ imageUrl: ev.target.result })
    reader.readAsDataURL(file)
  }

  return (
    <div style={{
      background: '#fff', borderRadius: 8, border: '1px solid #e0e0e0',
      overflow: 'hidden', boxShadow: editing ? '0 0 0 2px #39C077' : 'none',
      transition: 'box-shadow 0.2s',
    }}>
      {/* Card header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0.875rem 1.25rem', background: editing ? '#FFF3E8' : '#FAFAFA',
        borderBottom: '1px solid #e0e0e0',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ color: '#888', fontSize: '0.8rem', userSelect: 'none' }}>#{idx + 1}</span>
          <span style={{ fontWeight: 600, fontSize: '0.9rem', color: '#1B2033' }}>
            {LABEL[block.type] || block.type}
          </span>
          {block.id === 'hero' && <span style={{ fontSize: '0.7rem', background: '#39C077', color: '#fff', padding: '1px 6px', borderRadius: 3, fontWeight: 700 }}>HERO</span>}
        </div>
        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          <button className="btn-ghost" onClick={() => onMove('up')} disabled={idx === 0} title="Move up" style={{ padding: '0.3rem 0.6rem' }}>↑</button>
          <button className="btn-ghost" onClick={() => onMove('down')} disabled={idx === total - 1} title="Move down" style={{ padding: '0.3rem 0.6rem' }}>↓</button>
          {editing ? (
            <>
              <button className="btn-primary" onClick={onSave} style={{ padding: '0.4rem 1rem', fontSize: '0.875rem' }}>Save</button>
              <button className="btn-ghost" onClick={onCancel}>Cancel</button>
            </>
          ) : (
            <button className="btn-secondary" onClick={onEdit} style={{ padding: '0.4rem 1rem', fontSize: '0.875rem' }}>Edit</button>
          )}
          <button className="btn-danger" onClick={onDelete} title="Delete block" style={{ padding: '0.4rem 0.75rem' }}>✕</button>
        </div>
      </div>

      {/* Card body */}
      {editing && (
        <div style={{ padding: '1.25rem' }}>
          {/* HERO block editor */}
          {block.type === 'hero' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label>Event Title</label>
                <input type="text" value={block.title} onChange={e => onUpdate({ title: e.target.value })} placeholder="Event Title" />
              </div>
              <div className="form-group">
                <label>Subtitle</label>
                <input type="text" value={block.subtitle} onChange={e => onUpdate({ subtitle: e.target.value })} placeholder="Subtitle / tagline" />
              </div>
              <div className="form-group">
                <label>Header Image</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button className="btn-ghost" onClick={() => fileRef.current.click()}>
                    {block.imageUrl ? 'Replace Image' : 'Upload Image'}
                  </button>
                  {block.imageUrl && (
                    <button className="btn-danger" onClick={() => onUpdate({ imageUrl: '' })} style={{ fontSize: '0.8rem' }}>
                      Remove Image
                    </button>
                  )}
                  <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
                </div>
                {block.imageUrl && (
                  <img src={block.imageUrl} alt="Preview" style={{ marginTop: '0.75rem', width: '100%', maxHeight: 180, objectFit: 'cover', borderRadius: 4 }} />
                )}
              </div>
              <div className="form-group">
                <label>Overlay Darkness: {Math.round((block.overlayOpacity ?? 0.45) * 100)}%</label>
                <input
                  type="range" min="0" max="0.85" step="0.05"
                  value={block.overlayOpacity ?? 0.45}
                  onChange={e => onUpdate({ overlayOpacity: parseFloat(e.target.value) })}
                  style={{ width: '100%' }}
                />
              </div>
            </div>
          )}

          {/* TEXT block editor */}
          {block.type === 'text' && (
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Content</label>
              <WysiwygEditor value={block.html} onChange={html => onUpdate({ html })} />
            </div>
          )}

          {/* CTA block editor */}
          {block.type === 'cta' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label>Content</label>
                <WysiwygEditor value={block.html} onChange={html => onUpdate({ html })} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Button Label</label>
                <input type="text" value={block.buttonLabel || ''} onChange={e => onUpdate({ buttonLabel: e.target.value })} placeholder="Register Now" />
              </div>
            </div>
          )}

          {/* IMAGE block editor */}
          {block.type === 'image' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label>Image</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button className="btn-ghost" onClick={() => fileRef.current.click()}>
                    {block.imageUrl ? 'Replace Image' : 'Upload Image'}
                  </button>
                  {block.imageUrl && (
                    <button className="btn-danger" onClick={() => onUpdate({ imageUrl: '' })} style={{ fontSize: '0.8rem' }}>Remove</button>
                  )}
                  <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
                </div>
                {block.imageUrl && (
                  <img src={block.imageUrl} alt="Preview" style={{ marginTop: '0.75rem', width: '100%', maxHeight: 220, objectFit: 'cover', borderRadius: 4 }} />
                )}
                {!block.imageUrl && (
                  <div style={{
                    marginTop: '0.75rem', background: '#F5F5F5', border: '2px dashed #ccc',
                    borderRadius: 4, padding: '3rem', textAlign: 'center', color: '#888',
                  }}>No image uploaded</div>
                )}
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Caption (optional)</label>
                <input type="text" value={block.caption || ''} onChange={e => onUpdate({ caption: e.target.value })} placeholder="Image caption" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Preview (when not editing) */}
      {!editing && (
        <div style={{ padding: '0.875rem 1.25rem' }}>
          {block.type === 'hero' && (
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
              {block.imageUrl
                ? <img src={block.imageUrl} alt="" style={{ width: 80, height: 50, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }} />
                : <div style={{ width: 80, height: 50, background: '#e0e0e0', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa', fontSize: '0.75rem', flexShrink: 0 }}>No image</div>
              }
              <div>
                <p style={{ fontWeight: 600, color: '#1B2033' }}>{block.title}</p>
                <p style={{ color: '#888', fontSize: '0.875rem' }}>{block.subtitle}</p>
              </div>
            </div>
          )}
          {(block.type === 'text' || block.type === 'cta') && (
            <div style={{ color: '#888', fontSize: '0.875rem', maxHeight: 60, overflow: 'hidden' }}
              dangerouslySetInnerHTML={{ __html: block.html }} />
          )}
          {block.type === 'image' && (
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              {block.imageUrl
                ? <img src={block.imageUrl} alt="" style={{ width: 80, height: 50, objectFit: 'cover', borderRadius: 4 }} />
                : <div style={{ color: '#aaa', fontSize: '0.875rem' }}>No image uploaded — click Edit to add one.</div>
              }
              {block.caption && <span style={{ color: '#888', fontSize: '0.875rem' }}>{block.caption}</span>}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Registrations ────────────────────────────────────────────────────────────
function RegistrationsTab({ showToast }) {
  const { registrations, exportCSV, deleteRegistration } = useRegistrations()
  const [search, setSearch] = useState('')

  const filtered = registrations.filter(r =>
    r.email.toLowerCase().includes(search.toLowerCase())
  )

  const handleExport = () => {
    if (registrations.length === 0) { showToast('No registrations to export.', 'error'); return }
    exportCSV()
    showToast(`Exported ${registrations.length} registration(s).`)
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1B2033' }}>Registrations</h2>
          <p style={{ color: '#888', fontSize: '0.875rem' }}>{registrations.length} total registration{registrations.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn-primary" onClick={handleExport} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          ↓ Export CSV
        </button>
      </div>

      {/* Search */}
      <div style={{ marginBottom: '1rem' }}>
        <input
          type="text"
          placeholder="Search email…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ maxWidth: 320 }}
        />
      </div>

      {/* Table */}
      {registrations.length === 0 ? (
        <div style={{
          background: '#fff', borderRadius: 8, border: '1px solid #e0e0e0',
          padding: '4rem', textAlign: 'center', color: '#888',
        }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📋</div>
          <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>No registrations yet</p>
          <p style={{ fontSize: '0.875rem' }}>Registrations will appear here as users sign up from the landing page.</p>
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: 8, border: '1px solid #e0e0e0', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: '#FAFAFA', borderBottom: '1px solid #e0e0e0' }}>
                <th style={{ padding: '0.875rem 1.25rem', textAlign: 'left', fontWeight: 600, color: '#4A4A4A' }}>#</th>
                <th style={{ padding: '0.875rem 1.25rem', textAlign: 'left', fontWeight: 600, color: '#4A4A4A' }}>Email</th>
                <th style={{ padding: '0.875rem 1.25rem', textAlign: 'left', fontWeight: 600, color: '#4A4A4A' }}>Registered At</th>
                <th style={{ padding: '0.875rem 1.25rem', textAlign: 'left', fontWeight: 600, color: '#4A4A4A' }}></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr key={r.id} style={{ borderBottom: '1px solid #F0F0F0' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#FAFAFA'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}>
                  <td style={{ padding: '0.875rem 1.25rem', color: '#888' }}>{i + 1}</td>
                  <td style={{ padding: '0.875rem 1.25rem', fontWeight: 500, color: '#1B2033' }}>{r.email}</td>
                  <td style={{ padding: '0.875rem 1.25rem', color: '#888' }}>
                    {new Date(r.timestamp).toLocaleString()}
                  </td>
                  <td style={{ padding: '0.875rem 1.25rem', textAlign: 'right' }}>
                    <button
                      className="btn-danger"
                      onClick={() => { if (confirm(`Remove ${r.email}?`)) { deleteRegistration(r.id); showToast('Registration deleted.') } }}
                      style={{ padding: '0.3rem 0.75rem', fontSize: '0.8rem' }}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p style={{ padding: '1.5rem', textAlign: 'center', color: '#888' }}>No results for "{search}"</p>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Settings ─────────────────────────────────────────────────────────────────
function SettingsTab({ showToast, changePassword }) {
  const [current, setCurrent]   = useState('')
  const [newPw, setNewPw]       = useState('')
  const [confirm, setConfirm]   = useState('')
  const [error, setError]       = useState('')

  const handlePwChange = (e) => {
    e.preventDefault()
    setError('')
    const stored = localStorage.getItem('epam_admin_password') || 'admin123'
    if (current !== stored) { setError('Current password is incorrect.'); return }
    if (newPw.length < 6)   { setError('New password must be at least 6 characters.'); return }
    if (newPw !== confirm)  { setError('Passwords do not match.'); return }
    changePassword(newPw)
    setCurrent(''); setNewPw(''); setConfirm('')
    showToast('Password changed successfully.')
  }

  return (
    <div style={{ maxWidth: 480 }}>
      <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1B2033', marginBottom: '1.5rem' }}>
        Settings
      </h2>

      <div style={{
        background: '#fff', borderRadius: 8, border: '1px solid #e0e0e0',
        padding: '1.5rem', marginBottom: '1.5rem',
      }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', color: '#1B2033' }}>
          Change Password
        </h3>
        <form onSubmit={handlePwChange}>
          <div className="form-group">
            <label>Current Password</label>
            <input type="password" value={current} onChange={e => { setCurrent(e.target.value); setError('') }} />
          </div>
          <div className="form-group">
            <label>New Password</label>
            <input type="password" value={newPw} onChange={e => { setNewPw(e.target.value); setError('') }} placeholder="Min. 6 characters" />
          </div>
          <div className="form-group">
            <label>Confirm New Password</label>
            <input type="password" value={confirm} onChange={e => { setConfirm(e.target.value); setError('') }} />
          </div>
          {error && <p style={{ color: '#c53030', fontSize: '0.875rem', marginBottom: '1rem' }}>{error}</p>}
          <button type="submit" className="btn-primary">Update Password</button>
        </form>
      </div>

      <div style={{
        background: '#FFFBEB', border: '1px solid #FEF3C7',
        borderRadius: 8, padding: '1rem 1.25rem', fontSize: '0.875rem', color: '#92400E',
      }}>
        <strong>Note:</strong> All page content and registrations are stored in your browser's localStorage. Data persists across sessions on this device.
      </div>
    </div>
  )
}
