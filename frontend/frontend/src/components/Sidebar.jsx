import { useRef, useState } from 'react'
import { DocIcon, ImportIcon, PlusIcon, RefreshIcon, SpinnerIcon, TrashIcon, UsersIcon } from './Icons'

function formatRelativeTime(isoString) {
  const diffMs = Date.now() - new Date(isoString).getTime()
  const minutes = Math.round(diffMs / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  return `${days}d ago`
}

function DocumentRow({ doc, isActive, isShared, onSelect, onDelete }) {
  const [confirming, setConfirming] = useState(false)

  return (
    <li className={`doc-row${isActive ? ' doc-row--active' : ''}`}>
      <button type="button" className="doc-row__main" onClick={() => onSelect(doc.id)}>
        {isShared ? (
          <UsersIcon className="doc-row__icon" aria-label="Shared document" />
        ) : (
          <DocIcon className="doc-row__icon" aria-hidden="true" />
        )}
        <span className="doc-row__title">{doc.title || 'Untitled Document'}</span>
        {isShared ? (
          <span className="doc-row__meta">Shared &middot; {doc.owner}</span>
        ) : (
          <span className="doc-row__time">{formatRelativeTime(doc.updated_at)}</span>
        )}
      </button>

      {!isShared && onDelete && (
        confirming ? (
          <span className="doc-row__confirm">
            <button
              type="button"
              className="doc-row__confirm-yes"
              onClick={() => {
                setConfirming(false)
                onDelete(doc.id)
              }}
            >
              Delete
            </button>
            <button type="button" className="doc-row__confirm-no" onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </span>
        ) : (
          <button
            type="button"
            className="doc-row__delete"
            title="Delete document"
            aria-label={`Delete "${doc.title || 'Untitled Document'}"`}
            onClick={(e) => {
              e.stopPropagation()
              setConfirming(true)
            }}
          >
            <TrashIcon />
          </button>
        )
      )}
    </li>
  )
}

export default function Sidebar({
  myDocuments,
  sharedDocuments,
  status,
  activeId,
  onSelect,
  onCreate,
  onDelete,
  onImport,
  onRetry,
  creating,
  importing,
  currentUser,
  onSwitchUser,
}) {
  const fileInputRef = useRef(null)
  const busy = creating || importing

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // allow re-importing the same filename later
    if (file) onImport(file)
  }

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__logo">A</span>
        <span className="sidebar__product">Ajaia Doc</span>
      </div>

      <div className="sidebar__actions">
        <button type="button" className="sidebar__new-btn" onClick={onCreate} disabled={busy}>
          {creating ? <SpinnerIcon /> : <PlusIcon />}
          <span>New document</span>
        </button>
        <button
          type="button"
          className="sidebar__new-btn sidebar__new-btn--secondary"
          onClick={handleImportClick}
          disabled={busy}
          title="Import a .txt or .md file"
        >
          {importing ? <SpinnerIcon /> : <ImportIcon />}
          <span>Import</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.md,text/plain,text/markdown"
          className="sidebar__file-input"
          aria-label="Import a TXT or Markdown file"
          onChange={handleFileChange}
        />
      </div>
      <p className="sidebar__hint-text">Supported files: TXT and Markdown</p>

      <div className="sidebar__list-wrap">
        <div className="sidebar__section-label">My Documents</div>

        {status === 'loading' && (
          <div className="sidebar__hint">
            <SpinnerIcon /> Loading documents…
          </div>
        )}

        {status === 'error' && (
          <div className="sidebar__hint sidebar__hint--error">
            <span>Couldn't load documents.</span>
            <button type="button" className="sidebar__retry" onClick={onRetry}>
              <RefreshIcon /> Retry
            </button>
          </div>
        )}

        {status === 'ready' && myDocuments.length === 0 && (
          <div className="sidebar__hint">No documents yet. Create your first one.</div>
        )}

        {status === 'ready' && myDocuments.length > 0 && (
          <ul className="doc-list">
            {myDocuments.map((doc) => (
              <DocumentRow
                key={doc.id}
                doc={doc}
                isActive={doc.id === activeId}
                onSelect={onSelect}
                onDelete={onDelete}
              />
            ))}
          </ul>
        )}

        <div className="sidebar__section-label sidebar__section-label--muted">Shared with me</div>

        {status === 'ready' && sharedDocuments.length === 0 && (
          <div className="sidebar__hint">Nothing shared with you yet.</div>
        )}

        {status === 'ready' && sharedDocuments.length > 0 && (
          <ul className="doc-list">
            {sharedDocuments.map((doc) => (
              <DocumentRow key={doc.id} doc={doc} isActive={doc.id === activeId} isShared onSelect={onSelect} />
            ))}
          </ul>
        )}
      </div>

      <button type="button" className="sidebar__account" onClick={onSwitchUser} title="Switch account">
        <span className="sidebar__avatar">{currentUser?.[0]?.toUpperCase()}</span>
        <div className="sidebar__account-meta">
          <span className="sidebar__account-name">{currentUser}</span>
          <span className="sidebar__account-role">Switch account</span>
        </div>
      </button>
    </aside>
  )
}
