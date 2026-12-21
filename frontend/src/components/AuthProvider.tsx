import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session } from '../lib/auth'
import {
  readSession,
  saveSession,
  clearSession,
  getIdentity,
  logout,
} from '../lib/auth'
import { AuthContext } from '../lib/authContext'
import { IdentityDialog } from './IdentityDialog'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readSession)
  const [checking, setChecking] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const saved = readSession()

    async function restore() {
      try {
        if (!saved) return

        const participant = await getIdentity(
          saved.token, controller.signal,
        )

        if (!controller.signal.aborted) {
          const updated = { ...saved, participant }
          saveSession(updated)
          setSession(updated)
        }
      } catch (err) {
        if (controller.signal.aborted) return

        if (err instanceof Error && err.message.includes('401')) {
          clearSession()
          setSession(null)
        }
      } finally {
        if (!controller.signal.aborted) setChecking(false)
      }
    }

    void restore()

    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!session) return

    const timer = window.setInterval(() => {
      if (Date.parse(session.expires_at) <= Date.now()) {
        clearSession()
        setSession(null)
      }
    }, 30000)

    return () => window.clearInterval(timer)
  }, [session])

  function signIn(next: Session) {
    saveSession(next)
    setSession(next)
    setDialogOpen(false)
  }

  async function signOut() {
    if (session) {
      await logout(session.token).catch(() => undefined)
    }

    clearSession()
    setSession(null)
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        checking,
        identify: () => setDialogOpen(true),
        signIn,
        signOut,
      }}
    >
      {children}

      {dialogOpen && (
        <IdentityDialog
          onClose={() => setDialogOpen(false)}
          onLogin={signIn}
        />
      )}
    </AuthContext.Provider>
  )
}
