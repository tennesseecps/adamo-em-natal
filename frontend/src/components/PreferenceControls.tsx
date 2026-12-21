import { useState } from 'react'
import { useAuth } from '../lib/authContext'
import { useCollaboration } from '../lib/collaborationContext'
import { voteOptions } from '../lib/collaboration'
import type { Vote } from '../lib/collaboration'

export function PreferenceControls({
  activityId,
}: {
  activityId: string
}) {
  const { session, checking, identify } = useAuth()
  const {
    preferences,
    loading,
    error,
    setVote,
    setFavorite,
    reload,
  } = useCollaboration()

  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState('')

  const vote = preferences.votes[activityId] ?? null
  const favorite = preferences.favorites.includes(activityId)

  async function changeVote(value: Vote | null) {
    setBusy(true)
    setFailure('')

    try {
      await setVote(activityId, value)
    } catch {
      setFailure('Voto n\u00e3o salvo. Tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  async function toggleFavorite() {
    setBusy(true)
    setFailure('')

    try {
      await setFavorite(activityId, !favorite)
    } catch {
      setFailure('Favorito n\u00e3o salvo. Tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  if (checking) return null

  if (!session) {
    return (
      <button
        type="button"
        onClick={identify}
        className="relative z-20 min-h-11 text-xs font-semibold text-petroleum underline"
      >
        Identifique-se para votar
      </button>
    )
  }

  if (error) {
    return (
      <button
        type="button"
        onClick={reload}
        className="relative z-20 min-h-11 text-xs text-red-700 underline"
      >
        Recarregar prefer&ecirc;ncias
      </button>
    )
  }

  return (
    <div className="relative z-20 cursor-default space-y-2 border-t border-black/10 pt-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-petroleum">
          Seu interesse
        </span>

        <button
          type="button"
          aria-label={favorite ? 'Remover favorito' : 'Favoritar'}
          aria-pressed={favorite}
          disabled={busy || loading}
          onClick={() => void toggleFavorite()}
          className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-black/10 ${
            favorite ? 'bg-sand text-coral' : 'text-petroleum'
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill={favorite ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z" />
          </svg>
        </button>
      </div>

      <select
        aria-label="Seu interesse nesta atividade"
        value={vote === null ? '' : String(vote)}
        disabled={busy || loading}
        onChange={event => {
          const value = event.target.value
          void changeVote(value === '' ? null : Number(value) as Vote)
        }}
        className={`min-h-11 w-full rounded-xl border border-black/15 px-2 py-2 text-xs font-medium ${
          vote === null
            ? 'bg-white text-muted'
            : 'bg-sand text-petroleum'
        }`}
      >
        <option value="">Ainda n&atilde;o votei</option>

        {voteOptions.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {busy && (
        <p role="status" className="text-xs text-muted">
          Salvando...
        </p>
      )}

      {failure && (
        <p role="alert" className="text-xs text-red-700">
          {failure}
        </p>
      )}
    </div>
  )
}
