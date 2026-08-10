const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
const TOKEN_KEY = 'ajaia_auth_token'
const USER_KEY = 'ajaia_current_user'

// Lightweight dev-only auth: no password entry in the UI. Selecting a demo
// user in the account picker signs in with a known dev password behind the
// scenes, reusing the same TokenAuthentication set up in earlier steps.
export const DEMO_USERS = [
  { username: 'shayan', password: 'shayan-dev-pass', displayName: 'Shayan' },
  { username: 'ahmed', password: 'ahmed-dev-pass', displayName: 'Ahmed' },
]

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

export function getCurrentUsername() {
  return localStorage.getItem(USER_KEY)
}

export async function loginAs(username) {
  const demoUser = DEMO_USERS.find((u) => u.username === username)
  if (!demoUser) throw new ApiError(`Unknown demo user "${username}".`)

  let res
  try {
    res = await fetch(`${API_BASE}/auth/token/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: demoUser.username, password: demoUser.password }),
    })
  } catch {
    throw new ApiError("Can't reach the server. Is the Django backend running?")
  }
  if (!res.ok) {
    throw new ApiError('Could not sign in. Has `manage.py seed_demo_users` been run?', res.status)
  }
  const data = await res.json()
  localStorage.setItem(TOKEN_KEY, data.token)
  localStorage.setItem(USER_KEY, demoUser.username)
  return demoUser.username
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

async function request(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY)
  if (!token) throw new ApiError('Not signed in.', 401)

  let res
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${token}`,
        ...options.headers,
      },
    })
  } catch {
    throw new ApiError("Can't reach the server. Is the Django backend running?")
  }

  if (res.status === 401) {
    logout()
    throw new ApiError('Your session expired. Please sign in again.', 401)
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`
    try {
      const body = await res.json()
      message = extractErrorMessage(body) || message
    } catch {
      // response had no JSON body
    }
    throw new ApiError(message, res.status)
  }

  if (res.status === 204) return null
  return res.json()
}

function extractErrorMessage(body) {
  if (typeof body === 'string') return body
  if (body.detail) return body.detail
  const firstField = Object.keys(body)[0]
  if (firstField && Array.isArray(body[firstField])) {
    return `${firstField}: ${body[firstField][0]}`
  }
  return null
}

export function listDocuments() {
  return request('/documents/')
}

export function listSharedDocuments() {
  return request('/documents/shared/')
}

export function createDocument(payload = {}) {
  return request('/documents/', { method: 'POST', body: JSON.stringify(payload) })
}

export function getDocument(id) {
  return request(`/documents/${id}/`)
}

export function updateDocument(id, payload) {
  return request(`/documents/${id}/`, { method: 'PUT', body: JSON.stringify(payload) })
}

export function deleteDocument(id) {
  return request(`/documents/${id}/`, { method: 'DELETE' })
}

export function listUsers() {
  return request('/users/')
}

export function listShares(documentId) {
  return request(`/documents/${documentId}/shares/`)
}

export function shareDocument(documentId, username) {
  return request(`/documents/${documentId}/shares/`, {
    method: 'POST',
    body: JSON.stringify({ username }),
  })
}

export function revokeShare(documentId, userId) {
  return request(`/documents/${documentId}/shares/${userId}/`, { method: 'DELETE' })
}
