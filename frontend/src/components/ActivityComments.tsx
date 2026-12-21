import { useEffect, useState } from 'react'
import { useAuth } from '../lib/authContext'
import type { ActivityComment } from '../lib/collaboration'
import {
  loadActivityCollaboration,
  addComment,
  editComment,
  deleteComment,
} from '../lib/collaboration'
import { Button, Card } from './ui'

function formatTimestamp(value: string) {
  const normalized = value.includes('T')
    ? value
    : value.replace(' ', 'T') + 'Z'

  const date = new Date(normalized)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

export function ActivityComments({
  activityId,
}: {
  activityId: string
}) {
  const { session, checking, identify } = useAuth()

  return (
    <Card className="space-y-4 p-5 md:p-6">
      <h2 className="section-title">
        Coment&aacute;rios do grupo
      </h2>

      {checking ? (
        <p role="status" className="text-sm text-muted">
          Carregando...
        </p>
      ) : !session ? (
        <>
          <p className="text-sm text-muted">
            Identifique-se para conversar sobre esta experi&ecirc;ncia.
          </p>
          <Button onClick={identify}>Identificar-se</Button>
        </>
      ) : (
        <CommentThread
          key={`${session.token}:${activityId}`}
          activityId={activityId}
          token={session.token}
          participantId={session.participant.id}
        />
      )}
    </Card>
  )
}

function CommentThread({
  activityId,
  token,
  participantId,
}: {
  activityId: string
  token: string
  participantId: number
}) {
  const { signOut, identify } = useAuth()
  const [comments, setComments] = useState<ActivityComment[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [loadFailed, setLoadFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [body, setBody] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    loadActivityCollaboration(
      token, activityId, controller.signal,
    )
      .then(result => {
        if (!controller.signal.aborted) {
          setComments(result.comments)
          setLoadFailed(false)
        }
      })
      .catch(err => {
        if (controller.signal.aborted) return

        if (err instanceof Error && err.message === 'API HTTP 401') {
          void signOut().then(identify)
          return
        }

        setLoadFailed(true)
        setError('N\u00e3o foi poss\u00edvel carregar os coment\u00e1rios.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, activityId, attempt])

  function reload() {
    setLoading(true)
    setError('')
    setAttempt(value => value + 1)
  }

  async function handleError(err: unknown) {
    if (err instanceof Error && err.message === 'API HTTP 401') {
      await signOut()
      identify()
      return
    }

    setError('N\u00e3o foi poss\u00edvel concluir a opera\u00e7\u00e3o. Tente novamente.')
  }

  function cancelEdit() {
    setEditingId(null)
    setBody('')
  }

  async function submit() {
    const text = body.trim()

    if (!text || busy) return

    setBusy(true)
    setError('')

    try {
      if (editingId !== null) {
        const updated = await editComment(token, editingId, text)

        setComments(previous =>
          previous.map(comment =>
            comment.id === updated.id ? updated : comment,
          ),
        )
      } else {
        const created = await addComment(token, activityId, text)

        setComments(previous => [...previous, created])
      }

      cancelEdit()
    } catch (err) {
      await handleError(err)
    } finally {
      setBusy(false)
    }
  }

  async function remove(id: number) {
    if (busy) return

    if (!window.confirm('Excluir este coment\u00e1rio?')) return

    setBusy(true)
    setError('')

    try {
      await deleteComment(token, id)

      setComments(previous =>
        previous.filter(comment => comment.id !== id),
      )

      if (editingId === id) cancelEdit()
    } catch (err) {
      await handleError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted">
          {loading ? 'Carregando...' : `${comments.length} coment\u00e1rios`}
        </p>

        <button
          type="button"
          disabled={loading || busy}
          onClick={reload}
          className="min-h-11 text-xs font-semibold text-petroleum underline"
        >
          Atualizar
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      {!loading && !loadFailed && comments.length === 0 && (
        <p className="text-sm text-muted">
          Seja a primeira pessoa a comentar.
        </p>
      )}

      {comments.map(comment => (
        <div
          key={comment.id}
          className="space-y-2 rounded-xl bg-sand/40 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-petroleum">
              {comment.author}
            </p>

            <time className="text-xs text-muted">
              {formatTimestamp(comment.created_at)}
            </time>
          </div>

          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
            {comment.body}
          </p>

          {comment.participant_id === participantId && (
            <div className="flex gap-4">
              <button
                type="button"
                disabled={busy || loading}
                onClick={() => {
                  setEditingId(comment.id)
                  setBody(comment.body)
                }}
                className="min-h-11 text-xs font-semibold text-petroleum"
              >
                Editar
              </button>

              <button
                type="button"
                disabled={busy || loading}
                onClick={() => void remove(comment.id)}
                className="min-h-11 text-xs font-semibold text-red-700"
              >
                Excluir
              </button>
            </div>
          )}
        </div>
      ))}

      {!loadFailed && (
        <form
          className="space-y-3"
          onSubmit={event => {
            event.preventDefault()
            void submit()
          }}
        >
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-petroleum">
              {editingId === null
                ? 'Escreva um coment\u00e1rio'
                : 'Editar coment\u00e1rio'}
            </span>

            <textarea
              value={body}
              onChange={event => setBody(event.target.value)}
              maxLength={2000}
              rows={3}
              disabled={busy || loading}
              placeholder={'Sugest\u00f5es, d\u00favidas ou informa\u00e7\u00f5es \u00fateis...'}
              className="w-full rounded-xl border border-black/15 bg-white p-3 text-sm"
            />
          </label>

          <p className="text-right text-xs text-muted">
            {body.length}/2000
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={busy || loading || !body.trim()}
              className="min-h-11 rounded-xl bg-petroleum px-4 text-sm font-semibold text-white disabled:opacity-50"
            >
              {busy
                ? 'Salvando...'
                : editingId === null
                  ? 'Publicar'
                  : 'Salvar altera\u00e7\u00e3o'}
            </button>

            {editingId !== null && (
              <Button
                variant="secondary"
                onClick={cancelEdit}
              >
                Cancelar
              </Button>
            )}
          </div>
        </form>
      )}
    </div>
  )
}
