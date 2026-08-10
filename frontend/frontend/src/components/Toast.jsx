import { AlertIcon } from './Icons'

export default function Toast({ message, onDismiss }) {
  if (!message) return null
  return (
    <div className="toast" role="alert">
      <AlertIcon />
      <span>{message}</span>
      <button type="button" className="toast__dismiss" onClick={onDismiss} aria-label="Dismiss">
        ×
      </button>
    </div>
  )
}
