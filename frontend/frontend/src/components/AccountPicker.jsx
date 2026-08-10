import { useState } from 'react'
import { DEMO_USERS } from '../api/client'

export default function AccountPicker({ onSelect }) {
  const [pending, setPending] = useState(null)
  const [error, setError] = useState(null)

  const handleSelect = async (username) => {
    setPending(username)
    setError(null)
    try {
      await onSelect(username)
    } catch (err) {
      setError(err.message || 'Could not sign in.')
    } finally {
      setPending(null)
    }
  }

  return (
    <div className="account-picker">
      <div className="account-picker__card">
        <span className="sidebar__logo account-picker__logo">A</span>
        <h1>Choose account</h1>
        <p>Pick a demo user to continue. This is a lightweight dev sign-in, not production auth.</p>

        <div className="account-picker__list">
          {DEMO_USERS.map((user) => (
            <button
              key={user.username}
              type="button"
              className="account-picker__option"
              disabled={pending !== null}
              onClick={() => handleSelect(user.username)}
            >
              <span className="account-picker__avatar">{user.displayName[0]}</span>
              <span className="account-picker__name">{user.displayName}</span>
              {pending === user.username && <span className="account-picker__status">Signing in…</span>}
            </button>
          ))}
        </div>

        {error && <p className="account-picker__error">{error}</p>}
      </div>
    </div>
  )
}
