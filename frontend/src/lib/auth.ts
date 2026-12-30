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
const VIEWER_KEY = 'adamo.viewer.v1'

export interface ViewerSession {
  token: string
  expires_at: string
}

export function validViewerSession(value: unknown): value is ViewerSession {
  if (!value || typeof value !== 'object') return false
  const s = value as ViewerSession
  return typeof s.token === 'string' && s.token.startsWith('viewer.v1.') &&
    typeof s.expires_at === 'string' && Date.parse(s.expires_at) > Date.now()
}

export function clearViewerSession() {
  try { localStorage.removeItem(VIEWER_KEY) } catch { /* unavailable */ }
}

export function readViewerSession(): ViewerSession | null {
  try {
    const s: unknown = JSON.parse(localStorage.getItem(VIEWER_KEY) ?? 'null')
    if (validViewerSession(s)) return s
  } catch { /* invalid storage */ }
  clearViewerSession()
  return null
}

export function saveViewerSession(s: ViewerSession) {
  try { localStorage.setItem(VIEWER_KEY, JSON.stringify(s)) } catch { /* memory only */ }
}

export async function loginViewer(code: string) {
  const s = await apiRequest<ViewerSession>('/auth/viewer/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  })
  if (!validViewerSession(s)) throw new Error('Invalid viewer session')
  return s
}

export async function verifyViewer(token: string, signal?: AbortSignal) {
  const identity = await authenticatedRequest<{ role: string }>(token, '/auth/viewer/me', { signal })
  if (identity.role !== 'viewer') throw new Error('Invalid viewer identity')
}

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
