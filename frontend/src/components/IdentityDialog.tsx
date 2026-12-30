import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { Participant, Session, ViewerSession } from '../lib/auth'
import { listParticipants, login, loginViewer } from '../lib/auth'
import { Button } from './ui'

interface Props {
  onClose: () => void
  onLogin: (session: Session) => void
  onViewerLogin: (session: ViewerSession) => void
}

function errorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : ''

  if (message.includes('401')) {
    return 'C\u00f3digo de acesso incorreto.'
  }

  if (message.includes('429')) {
    return 'Muitas tentativas. Aguarde um minuto.'
  }

  if (message.includes('403')) {
    return 'Participante n\u00e3o autorizado.'
  }

  return 'N\u00e3o foi poss\u00edvel conectar. Tente novamente.'
}

export function IdentityDialog({ onClose, onLogin, onViewerLogin }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [code, setCode] = useState('')
  const [viewer, setViewer] = useState(false)
  const [showCode, setShowCode] = useState(false)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const element = dialog.current
    element?.showModal()

    return () => element?.close()
  }, [])

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setBusy(true)

    try {
      if (viewer) {
        const session = await loginViewer(code.trim())
        setCode('')
        onViewerLogin(session)
      } else {
        setParticipants(await listParticipants(code.trim()))
      }
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function selectParticipant(participant: Participant) {
    setError('')
    setBusy(true)

    try {
      const session = await login(code.trim(), participant.id)
      setCode('')
      setShowCode(false)
      onLogin(session)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={dialog}
      onCancel={event => {
        event.preventDefault()
        if (!busy) onClose()
      }}
      aria-labelledby="identity-title"
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-32px)] max-w-md overflow-y-auto rounded-3xl border-0 bg-white p-6 shadow-2xl backdrop:bg-black/40"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Adamo em Natal</p>
          <h2 id="identity-title" className="section-title mt-2">
            {participants.length ? 'Quem \u00e9 voc\u00ea?' : 'Identifique-se'}
          </h2>
        </div>
        <button
          type="button"
          aria-label="Fechar"
          disabled={busy}
          onClick={onClose}
          className="min-h-11 min-w-11 rounded-xl text-2xl text-muted"
        >
          &times;
        </button>
      </div>

      {participants.length === 0 ? (
        <form onSubmit={verify} className="mt-5 space-y-4">
          <p className="text-sm leading-relaxed text-muted">
            {'Informe o c\u00f3digo de acesso para participar da organiza\u00e7\u00e3o da viagem.'}
          </p>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={viewer} disabled={busy}
              onChange={event => { setViewer(event.target.checked); setError(''); setCode('') }} />
            Somente visualizar a agenda
          </label>
          <label className="block text-sm font-semibold">
            {'C\u00f3digo de acesso'}
            <input
              type={showCode ? 'text' : 'password'}
              value={code}
              onChange={event => setCode(event.target.value)}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              maxLength={256}
              disabled={busy}
              className="mt-2 w-full rounded-xl border border-black/15 px-4 py-3"
            />
            <button
              type="button"
              aria-pressed={showCode}
              onClick={() => setShowCode(value => !value)}
              className="mt-1 min-h-11 text-xs font-semibold text-petroleum underline"
            >
              {showCode ? 'Ocultar c\u00f3digo' : 'Mostrar c\u00f3digo'}
            </button>
          </label>

          <Button
            type="submit"
            disabled={busy || !code.trim()}
            className="w-full"
          >
            {busy ? 'Verificando...' : 'Continuar'}
          </Button>
        </form>
      ) : (
        <div className="mt-5 space-y-3">
          <p className="text-sm text-muted">
            Selecione seu nome.
          </p>

          {participants.map(participant => (
            <button
              key={participant.id}
              type="button"
              disabled={busy}
              onClick={() => void selectParticipant(participant)}
              className="flex min-h-14 w-full items-center justify-between rounded-xl border border-black/10 px-4 text-left font-semibold text-petroleum hover:bg-sand"
            >
              <span>{participant.name}</span>
              <span aria-hidden="true">&rsaquo;</span>
            </button>
          ))}

          <Button
            variant="ghost"
            disabled={busy}
            onClick={() => {
              setParticipants([])
              setCode('')
      setShowCode(false)
              setError('')
            }}
          >
            {'Usar outro c\u00f3digo'}
          </Button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {error}
        </p>
      )}

      <p className="mt-5 text-xs leading-relaxed text-muted">
        {'Seu navegador lembrar\u00e1 sua identifica\u00e7\u00e3o.'}
      </p>
    </dialog>
  )
}
