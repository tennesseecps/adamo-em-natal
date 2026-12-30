import { createContext, useContext } from 'react'
import type { Session, ViewerSession } from './auth'

export interface AuthState {
  session: Session | null
  viewerSession: ViewerSession | null
  checking: boolean
  identify: () => void
  signIn: (session: Session) => void
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth() {
  const auth = useContext(AuthContext)

  if (!auth) {
    throw new Error('AuthProvider unavailable')
  }

  return auth
}
