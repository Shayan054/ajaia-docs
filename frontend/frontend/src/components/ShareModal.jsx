import { useEffect, useState } from 'react'
import { listShares, listUsers, shareDocument, revokeShare, ApiError } from '../api/client'
import { CheckIcon, SpinnerIcon } from './Icons'

export default function ShareModal({ doc, onClose }) {
  const [status, setStatus] = useState('loading')
  const [shares, setShares] = useState([])
  const [users, setUsers] = useState([])
  const [selected, setSelected] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [revokingId, setRevokingId] = useState(null)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    let cancelled = false
    Promise.all([listShares(doc.id), listUsers()])
      .then(([shareList, userList]) => {
        if (cancelled) return
        setShares(shareList)
        setUsers(userList)
        setStatus('ready')
      })
      .catch(() => !cancelled && setStatus('error'))
    return () => {
      cancelled = true
    }
  }, [doc.id])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const shareableUsers = users.filter(
    (u) => u.username !== doc.owner && !shares.some((s) => s.user.username === u.username)
  )

  const handleShare = async (e) => {
    e.preventDefault()
    if (!selected) return
    setSubmitting(true)
    setFeedback(null)
    try {
      const share = await shareDocument(doc.id, selected)
      setShares((prev) => [...prev, share])
      setSelected('')
      setFeedback({ type: 'success', text: `Shared with ${share.user.username}.` })
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof ApiError ? err.message : 'Could not share the document.' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleRevoke = async (userId, username) => {
    setRevokingId(userId)
    setFeedback(null)
    try {
      await revokeShare(doc.id, userId)
      setShares((prev) => prev.filter((s) => s.user.id !== userId))
      setFeedback({ type: 'success', text: `Removed ${username}'s access.` })
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof ApiError ? err.message : 'Could not remove access.' })
    } finally {
      setRevokingId(null)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal share-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal__header">
          <h2 id="share-modal-title">
            Share <span className="share-modal__doc-title">&ldquo;{doc.title || 'Untitled Document'}&rdquo;</span>
          </h2>
          <button type="button" className="modal__close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {status === 'loading' && (
          <p className="share-modal__hint">
            <SpinnerIcon /> Loading…
          </p>
        )}

        {status === 'error' && <p className="share-modal__hint share-modal__hint--error">Couldn't load sharing info.</p>}

        {status === 'ready' && (
          <>
            <form className="share-modal__form" onSubmit={handleShare}>
              <select
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                disabled={submitting || shareableUsers.length === 0}
                aria-label="Select a person to share with"
              >
                <option value="">
                  {shareableUsers.length === 0 ? 'No one else to share with' : 'Select a person…'}
                </option>
                {shareableUsers.map((u) => (
                  <option key={u.id} value={u.username}>
                    {u.username}
                  </option>
                ))}
              </select>
              <button type="submit" disabled={!selected || submitting}>
                {submitting ? <SpinnerIcon /> : 'Share'}
              </button>
            </form>

            {feedback && (
              <p className={`share-modal__feedback share-modal__feedback--${feedback.type}`}>
                {feedback.type === 'success' && <CheckIcon />}
                {feedback.text}
              </p>
            )}

            <div className="share-modal__people">
              <span className="sidebar__section-label">People with access</span>
              <ul className="share-list">
                <li className="share-list__row">
                  <span className="share-list__avatar">{doc.owner[0]?.toUpperCase()}</span>
                  <span className="share-list__name">{doc.owner}</span>
                  <span className="share-list__badge">Owner</span>
                </li>
                {shares.map((share) => (
                  <li key={share.id} className="share-list__row">
                    <span className="share-list__avatar">{share.user.username[0]?.toUpperCase()}</span>
                    <span className="share-list__name">{share.user.username}</span>
                    <span className="share-list__badge share-list__badge--editor">Editor</span>
                    <button
                      type="button"
                      className="share-list__remove"
                      disabled={revokingId === share.user.id}
                      onClick={() => handleRevoke(share.user.id, share.user.username)}
                    >
                      {revokingId === share.user.id ? 'Removing…' : 'Remove'}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
