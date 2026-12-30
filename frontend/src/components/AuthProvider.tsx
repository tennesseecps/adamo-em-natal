import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session, ViewerSession } from '../lib/auth'
import {
  readSession,
  readViewerSession, saveViewerSession, clearViewerSession, verifyViewer,
  saveSession,
  clearSession,
  getIdentity,
  logout,
} from '../lib/auth'
import { AuthContext } from '../lib/authContext'
import { IdentityDialog } from './IdentityDialog'
import { consumeViewerLink, discardViewerLink } from '../lib/viewerLink'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readSession)
  const [viewerSession, setViewerSession] = useState<ViewerSession | null>(null)
  const [checking, setChecking] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [linkError, setLinkError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const saved = readSession()

    async function restore() {
      try {
        if (saved) discardViewerLink()
        if (!saved) {
          const linked = consumeViewerLink()
          if (linked) {
            try {
              const next = await linked
              if (!controller.signal.aborted) {
                saveViewerSession(next)
                setViewerSession(next)
              }
            } catch {
              if (!controller.signal.aborted) {
                setLinkError(true)
                setDialogOpen(true)
              }
            }
            return
          }
          const viewer = readViewerSession()
          if (viewer) {
            await verifyViewer(viewer.token, controller.signal)
            if (!controller.signal.aborted) setViewerSession(viewer)
          }
          return
        }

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
          clearViewerSession()
          setViewerSession(null)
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

  useEffect(() => {
    if (!viewerSession) return
    const timer = window.setInterval(() => {
      if (Date.parse(viewerSession.expires_at) <= Date.now()) {
        clearViewerSession()
        setViewerSession(null)
      }
    }, 30000)
    return () => window.clearInterval(timer)
  }, [viewerSession])

  function signInViewer(next: ViewerSession) {
    setLinkError(false)
    clearSession()
    setSession(null)
    saveViewerSession(next)
    setViewerSession(next)
    setDialogOpen(false)
  }

  function signIn(next: Session) {
    setLinkError(false)
    clearViewerSession()
    setViewerSession(null)
    saveSession(next)
    setSession(next)
    setDialogOpen(false)
  }

  async function signOut() {
    if (session) {
      await logout(session.token).catch(() => undefined)
    }

    clearSession()
    clearViewerSession()
    setViewerSession(null)
    setSession(null)
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        viewerSession,
        checking,
        identify: () => setDialogOpen(true),
        signIn,
        signOut,
      }}
    >
      {linkError && (
        <div role="alert" className="app-shell py-3 text-sm">
          Link de visitante inv&aacute;lido ou indispon&iacute;vel. Tente a identifica&ccedil;&atilde;o manual.
          <button type="button" onClick={() => setLinkError(false)} className="ml-2 underline">Fechar</button>
        </div>
      )}
      {children}

      {dialogOpen && (
        <IdentityDialog
          onClose={() => setDialogOpen(false)}
          onLogin={signIn}
          onViewerLogin={signInViewer}
        />
      )}
    </AuthContext.Provider>
  )
}
