import { apiRequest } from './api'

export interface Participant {
  id: number
  name: string
  role: 'admin' | 'participant'
}

export interface Session {
  token: string
  expires_at: string
  participant: Participant
}

const STORAGE_KEY = 'adamo.session.v1'

export function readSession(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null

    const session = JSON.parse(raw) as Session
    const expiry = Date.parse(session.expires_at)

    if (
      !session.token ||
      !session.participant ||
      !Number.isFinite(expiry) ||
      expiry <= Date.now()
    ) {
      clearSession()
      return null
    }

    return session
  } catch {
    return null
  }
}

export function saveSession(session: Session) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  } catch {
    // Session remains available in memory.
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage may be unavailable.
  }
}

export function listParticipants(code: string) {
  return apiRequest<Participant[]>('/auth/participants', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  })
}

export function login(code: string, participantId: number) {
  return apiRequest<Session>('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      code,
      participant_id: participantId,
    }),
  })
}

export function authenticatedRequest<T>(
  token: string,
  path: string,
  options: RequestInit = {},
) {
  const headers = new Headers(options.headers)
  headers.set('Authorization', `Bearer ${token}`)

  return apiRequest<T>(path, { ...options, headers })
}

export function getIdentity(token: string, signal?: AbortSignal) {
  return authenticatedRequest<Participant>(
    token, '/auth/me', { signal },
  )
}

export function logout(token: string) {
  return authenticatedRequest<{ status: string }>(
    token, '/auth/logout', { method: 'POST' },
  )
}
