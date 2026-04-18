import { useState, useEffect, useCallback, useRef } from 'react'
import './App.css'

const STORAGE_KEY = 'markdown-notes-v1'

const SAMPLE_NOTES = [
  {
    id: '1',
    content: `# Welcome to Markdown Notes\n\nThis is your **first note**. You can write *markdown* here and see a live preview on the right.\n\n## Features\n\n- Write notes in markdown\n- Auto-save every 2 seconds\n- Search your notes\n- Delete notes you no longer need\n\n## Markdown Support\n\nYou can use:\n\n- **bold text** with \`**double asterisks**\`\n- *italic text* with \`*single asterisks*\`\n- \`inline code\` with backticks\n- Headings with \`#\`, \`##\`, \`###\`\n\n---\n\n> Blockquotes look like this.\n\nHappy writing!`,
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    content: `# JavaScript Tips\n\n## Array Methods\n\nSome useful array methods:\n\n1. \`map()\` - transform elements\n2. \`filter()\` - keep matching elements\n3. \`reduce()\` - accumulate values\n4. \`find()\` - get first matching element\n\n## Code Example\n\n\`\`\`\nconst nums = [1, 2, 3, 4, 5];\nconst evens = nums.filter(n => n % 2 === 0);\nconsole.log(evens); // [2, 4]\n\`\`\`\n\n## Destructuring\n\nES6 destructuring is **powerful**:\n\n\`\`\`\nconst { name, age } = person;\nconst [first, ...rest] = array;\n\`\`\``,
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: '3',
    content: `# Project Ideas\n\n## Apps to Build\n\n1. Todo list with priorities\n2. Weather dashboard\n3. Recipe manager\n4. Budget tracker\n5. Habit tracker\n\n## Learning Goals\n\n- *React* — components, hooks, context\n- **TypeScript** — types, interfaces, generics\n- Node.js — REST APIs, authentication\n- Databases — SQL, NoSQL\n\n---\n\n> The best time to start is now.\n\n[React Docs](https://react.dev)`,
    updatedAt: new Date(Date.now() - 172800000).toISOString(),
  },
]

function parseMarkdown(text) {
  if (!text) return ''
  const lines = text.split('\n')
  const output = []
  let i = 0

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  }

  function applyInline(str) {
    let s = escapeHtml(str)
    // code
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>')
    // bold
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // italic
    s = s.replace(/\*(.+?)\*/g, '<em>$1</em>')
    // links
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    return s
  }

  while (i < lines.length) {
    const line = lines[i]

    // Code block
    if (line.startsWith('```')) {
      let code = ''
      i++
      while (i < lines.length && !lines[i].startsWith('```')) {
        code += escapeHtml(lines[i]) + '\n'
        i++
      }
      output.push(`<pre><code>${code.trimEnd()}</code></pre>`)
      i++
      continue
    }

    // HR
    if (/^---+$/.test(line.trim())) {
      output.push('<hr />')
      i++
      continue
    }

    // Headings
    const h3 = line.match(/^### (.+)/)
    const h2 = line.match(/^## (.+)/)
    const h1 = line.match(/^# (.+)/)
    if (h1) { output.push(`<h1>${applyInline(h1[1])}</h1>`); i++; continue }
    if (h2) { output.push(`<h2>${applyInline(h2[1])}</h2>`); i++; continue }
    if (h3) { output.push(`<h3>${applyInline(h3[1])}</h3>`); i++; continue }

    // Blockquote
    if (line.startsWith('> ')) {
      output.push(`<blockquote>${applyInline(line.slice(2))}</blockquote>`)
      i++
      continue
    }

    // Unordered list
    if (line.match(/^[-*] /)) {
      let items = ''
      while (i < lines.length && lines[i].match(/^[-*] /)) {
        items += `<li>${applyInline(lines[i].slice(2))}</li>`
        i++
      }
      output.push(`<ul>${items}</ul>`)
      continue
    }

    // Ordered list
    if (line.match(/^\d+\. /)) {
      let items = ''
      while (i < lines.length && lines[i].match(/^\d+\. /)) {
        const content = lines[i].replace(/^\d+\. /, '')
        items += `<li>${applyInline(content)}</li>`
        i++
      }
      output.push(`<ol>${items}</ol>`)
      continue
    }

    // Empty line
    if (line.trim() === '') {
      i++
      continue
    }

    // Paragraph
    output.push(`<p>${applyInline(line)}</p>`)
    i++
  }

  return output.join('\n')
}

function extractTitle(content) {
  if (!content) return 'Untitled'
  const lines = content.split('\n').filter(l => l.trim())
  if (!lines.length) return 'Untitled'
  const heading = lines[0].match(/^#+\s+(.+)/)
  if (heading) return heading[1]
  return lines[0].slice(0, 40) || 'Untitled'
}

function formatDate(isoStr) {
  const d = new Date(isoStr)
  const now = new Date()
  const diff = now - d
  if (diff < 60000) return 'just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

export default function App() {
  const [notes, setNotes] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) return JSON.parse(saved)
    } catch {}
    return SAMPLE_NOTES
  })
  const [activeId, setActiveId] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        return parsed[0]?.id || null
      }
    } catch {}
    return SAMPLE_NOTES[0].id
  })
  const [search, setSearch] = useState('')
  const [saveStatus, setSaveStatus] = useState('saved')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const saveTimerRef = useRef(null)

  const activeNote = notes.find(n => n.id === activeId) || null

  // Persist notes to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
  }, [notes])

  const filteredNotes = notes.filter(n => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      n.content.toLowerCase().includes(q) ||
      extractTitle(n.content).toLowerCase().includes(q)
    )
  })

  const handleNewNote = useCallback(() => {
    const newNote = {
      id: genId(),
      content: '# New Note\n\nStart writing here...',
      updatedAt: new Date().toISOString(),
    }
    setNotes(prev => [newNote, ...prev])
    setActiveId(newNote.id)
  }, [])

  const handleContentChange = useCallback((e) => {
    const value = e.target.value
    setNotes(prev => prev.map(n =>
      n.id === activeId ? { ...n, content: value, updatedAt: new Date().toISOString() } : n
    ))
    setSaveStatus('saving...')
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(() => setSaveStatus('saved'), 2000)
  }, [activeId])

  const handleDelete = useCallback(() => {
    setNotes(prev => {
      const updated = prev.filter(n => n.id !== activeId)
      setActiveId(updated[0]?.id || null)
      return updated
    })
    setConfirmDelete(false)
  }, [activeId])

  const snippet = (content) => {
    const lines = content.split('\n').filter(l => l.trim() && !l.startsWith('#'))
    return lines[0]?.replace(/[*`>-]/g, '').trim().slice(0, 50) || ''
  }

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-title">
            <h1>Notes</h1>
            <span>{notes.length} note{notes.length !== 1 ? 's' : ''}</span>
          </div>
          <button className="btn-new" onClick={handleNewNote}>+ New Note</button>
          <input
            className="search-input"
            placeholder="Search notes..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="note-list">
          {filteredNotes.length === 0 ? (
            <div className="empty-state">
              {notes.length === 0
                ? 'No notes yet.\nClick + to create your first note.'
                : 'No notes match your search.'}
            </div>
          ) : (
            filteredNotes.map(note => (
              <div
                key={note.id}
                className={`note-item${note.id === activeId ? ' active' : ''}`}
                onClick={() => setActiveId(note.id)}
              >
                <div className="note-item-title">{extractTitle(note.content)}</div>
                <div className="note-item-snippet">{snippet(note.content)}</div>
                <div className="note-item-date">{formatDate(note.updatedAt)}</div>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Editor */}
      <div className="editor-area">
        {activeNote ? (
          <>
            <div className="editor-toolbar">
              <div className="editor-toolbar-left">
                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{extractTitle(activeNote.content)}</span>
                <span className={`save-status${saveStatus === 'saved' ? ' saved' : ''}`}>{saveStatus}</span>
              </div>
              <button className="btn-delete" onClick={() => setConfirmDelete(true)}>Delete Note</button>
            </div>
            <div className="split-view">
              <div className="editor-pane">
                <div className="pane-label">Markdown</div>
                <textarea
                  className="editor-textarea"
                  value={activeNote.content}
                  onChange={handleContentChange}
                  spellCheck={false}
                />
              </div>
              <div className="preview-pane">
                <div className="pane-label">Preview</div>
                <div
                  className="preview-content"
                  dangerouslySetInnerHTML={{ __html: parseMarkdown(activeNote.content) }}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="no-note">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📝</div>
              <div>No notes yet. Click <strong style={{ color: 'var(--accent)' }}>+ New Note</strong> to get started.</div>
            </div>
          </div>
        )}
      </div>

      {/* Confirm Delete Modal */}
      {confirmDelete && (
        <div className="confirm-overlay" onClick={() => setConfirmDelete(false)}>
          <div className="confirm-box" onClick={e => e.stopPropagation()}>
            <h3>Delete Note?</h3>
            <p>This action cannot be undone. The note will be permanently deleted.</p>
            <div className="confirm-btns">
              <button className="btn-cancel" onClick={() => setConfirmDelete(false)}>Cancel</button>
              <button className="btn-confirm-del" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
