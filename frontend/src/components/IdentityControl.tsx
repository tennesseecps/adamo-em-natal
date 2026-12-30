import { useState } from 'react'
import { useAuth } from '../lib/authContext'

export function IdentityControl() {
  const { session, viewerSession, checking, identify, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  async function leave(switchUser: boolean) {
    setBusy(true)

    try {
      await signOut()
      setOpen(false)
      if (switchUser) identify()
    } finally {
      setBusy(false)
    }
  }

  if (checking) {
    return <span className="text-xs text-muted">...</span>
  }

  if (!session && !viewerSession) {
    return (
      <button
        type="button"
        onClick={identify}
        className="min-h-11 shrink-0 rounded-xl bg-petroleum px-3 text-xs font-semibold text-white sm:text-sm"
      >
        Identificar-se
      </button>
    )
  }

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(value => !value)}
        className="min-h-11 rounded-xl bg-sand px-3 text-xs font-semibold text-petroleum sm:text-sm"
      >
        {session?.participant.name ?? 'Visitante'} &#9662;
      </button>

      {open && (
        <div className="absolute right-0 top-full z-[60] mt-2 w-48 rounded-xl border border-black/10 bg-white p-2 shadow-lg">
          {session?.participant.role === 'admin' && (
            <p className="px-3 py-2 text-xs text-muted">
              Administrador
            </p>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={() => void leave(true)}
            className="min-h-11 w-full rounded-lg px-3 text-left text-sm hover:bg-sand"
          >
            {viewerSession ? 'Trocar acesso' : 'Trocar participante'}
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => void leave(false)}
            className="min-h-11 w-full rounded-lg px-3 text-left text-sm hover:bg-sand"
          >
            Sair
          </button>
        </div>
      )}
    </div>
  )
}
