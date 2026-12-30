import { useEffect, useState } from 'react'
import { useAuth } from './authContext'
import { agendaChangedEvent, loadAgenda, loadViewerAgenda } from './agenda'
import type { AgendaItem } from './agenda'

export function useAgenda() {
  const { session, viewerSession } = useAuth()
  const token = session?.token ?? viewerSession?.token
  const viewer = Boolean(viewerSession)

  const [snapshot, setSnapshot] = useState<{
    token: string
    items: AgendaItem[]
    error: string
  } | null>(null)

  const [revision, setRevision] = useState(0)

  useEffect(() => {
    function refresh() {
      setRevision(value => value + 1)
    }

    window.addEventListener(agendaChangedEvent, refresh)

    return () => {
      window.removeEventListener(agendaChangedEvent, refresh)
    }
  }, [])

  useEffect(() => {
    if (!token) return

    const controller = new AbortController()

    const loader = viewer ? loadViewerAgenda : loadAgenda
    loader(token, controller.signal)
      .then(items => {
        if (!controller.signal.aborted) {
          setSnapshot({ token, items, error: '' })
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setSnapshot({
            token,
            items: [],
            error: 'N\u00e3o foi poss\u00edvel carregar a agenda.',
          })
        }
      })

    return () => controller.abort()
  }, [token, revision, viewer])

  const current = token && snapshot?.token === token
    ? snapshot
    : null

  return {
    items: current?.items ?? [],
    error: current?.error ?? '',
    loading: Boolean(token && !current),
    reload: () => setRevision(value => value + 1),
  }
}