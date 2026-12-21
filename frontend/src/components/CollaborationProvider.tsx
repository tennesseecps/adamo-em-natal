import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useAuth } from '../lib/authContext'
import type { Preferences, Vote } from '../lib/collaboration'
import {
  loadPreferences,
  updateVote,
  updateFavorite,
} from '../lib/collaboration'
import { CollaborationContext } from '../lib/collaborationContext'

export function CollaborationProvider({
  children,
}: {
  children: ReactNode
}) {
  const { session } = useAuth()

  return (
    <ParticipantPreferences
      key={session?.token ?? 'anonymous'}
      token={session?.token ?? null}
    >
      {children}
    </ParticipantPreferences>
  )
}

function ParticipantPreferences({
  token,
  children,
}: {
  token: string | null
  children: ReactNode
}) {
  const { signOut, identify } = useAuth()
  const [preferences, setPreferences] = useState<Preferences>({
    votes: {},
    favorites: [],
  })
  const [loading, setLoading] = useState(Boolean(token))
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!token) return

    const controller = new AbortController()

    loadPreferences(token, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setPreferences(data)
          setError('')
        }
      })
      .catch(err => {
        if (controller.signal.aborted) return

        if (err instanceof Error && err.message === 'API HTTP 401') {
          void signOut().then(identify)
          return
        }

        setError('N\u00e3o foi poss\u00edvel carregar suas prefer\u00eancias.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
    // Session changes remount this provider.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, attempt])

  async function handleFailure(err: unknown) {
    if (err instanceof Error && err.message === 'API HTTP 401') {
      await signOut()
      identify()
    }

    throw err
  }

  async function setVote(id: string, value: Vote | null) {
    if (!token) {
      identify()
      return
    }

    try {
      const result = await updateVote(token, id, value)

      setPreferences(previous => {
        const votes = { ...previous.votes }

        if (result.vote === null) {
          delete votes[id]
        } else {
          votes[id] = result.vote
        }

        return { ...previous, votes }
      })
    } catch (err) {
      await handleFailure(err)
    }
  }

  async function setFavorite(id: string, value: boolean) {
    if (!token) {
      identify()
      return
    }

    try {
      const result = await updateFavorite(token, id, value)

      setPreferences(previous => ({
        ...previous,
        favorites: result.favorite
          ? [...new Set([...previous.favorites, id])]
          : previous.favorites.filter(item => item !== id),
      }))
    } catch (err) {
      await handleFailure(err)
    }
  }

  return (
    <CollaborationContext.Provider
      value={{
        preferences,
        loading,
        error,
        reload: () => {
          setLoading(true)
          setError('')
          setAttempt(value => value + 1)
        },
        setVote,
        setFavorite,
      }}
    >
      {children}
    </CollaborationContext.Provider>
  )
}
