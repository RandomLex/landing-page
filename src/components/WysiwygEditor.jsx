import { useRef, useEffect, useCallback } from 'react'

const TOOLS = [
  { cmd: 'bold',          icon: 'B',           title: 'Bold',          style: { fontWeight: 'bold' } },
  { cmd: 'italic',        icon: 'I',           title: 'Italic',        style: { fontStyle: 'italic' } },
  { cmd: 'underline',     icon: 'U',           title: 'Underline',     style: { textDecoration: 'underline' } },
  { cmd: 'insertUnorderedList', icon: '≡',    title: 'Bullet List',   style: {} },
  { cmd: 'insertOrderedList',   icon: '1.',   title: 'Numbered List', style: {} },
  { cmd: 'justifyLeft',   icon: '⬅',          title: 'Align Left',    style: {} },
  { cmd: 'justifyCenter', icon: '↔',          title: 'Align Center',  style: {} },
]

const HEADING_OPTIONS = [
  { value: 'p',  label: 'Paragraph' },
  { value: 'h1', label: 'Heading 1' },
  { value: 'h2', label: 'Heading 2' },
  { value: 'h3', label: 'Heading 3' },
]

export default function WysiwygEditor({ value, onChange }) {
  const editorRef = useRef(null)

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || ''
    }
  }, []) // only on mount

  const exec = useCallback((cmd, val) => {
    editorRef.current?.focus()
    document.execCommand(cmd, false, val)
    onChange(editorRef.current.innerHTML)
  }, [onChange])

  const handleInput = useCallback(() => {
    onChange(editorRef.current.innerHTML)
  }, [onChange])

  const handleHeading = useCallback((e) => {
    exec('formatBlock', e.target.value)
  }, [exec])

  const handleLink = useCallback(() => {
    const url = prompt('Enter URL:', 'https://')
    if (url) exec('createLink', url)
  }, [exec])

  return (
    <div style={{ border: '1.5px solid #e0e0e0', borderRadius: 4, overflow: 'hidden' }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 2, padding: '6px 8px',
        background: '#f9f9f9', borderBottom: '1px solid #e0e0e0',
        alignItems: 'center',
      }}>
        <select
          onChange={handleHeading}
          defaultValue="p"
          style={{
            fontSize: '0.8rem', border: '1px solid #ddd',
            borderRadius: 3, padding: '2px 4px', cursor: 'pointer',
            background: '#fff', marginRight: 4,
          }}
        >
          {HEADING_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        {TOOLS.map(t => (
          <button
            key={t.cmd}
            type="button"
            title={t.title}
            onMouseDown={e => { e.preventDefault(); exec(t.cmd) }}
            style={{
              ...t.style,
              background: 'none', border: '1px solid transparent',
              borderRadius: 3, padding: '2px 7px', cursor: 'pointer',
              fontSize: '0.85rem', minWidth: 28,
              color: '#4a4a4a',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#e8e8e8'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            {t.icon}
          </button>
        ))}
        <button
          type="button"
          title="Insert Link"
          onMouseDown={e => { e.preventDefault(); handleLink() }}
          style={{
            background: 'none', border: '1px solid transparent', borderRadius: 3,
            padding: '2px 7px', cursor: 'pointer', fontSize: '0.85rem', color: '#4a4a4a',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#e8e8e8'}
          onMouseLeave={e => e.currentTarget.style.background = 'none'}
        >
          🔗
        </button>
      </div>
      {/* Editable area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        style={{
          minHeight: 160, padding: '1rem',
          outline: 'none', fontSize: '1rem',
          lineHeight: 1.7, color: '#1B2033',
        }}
      />
    </div>
  )
}
