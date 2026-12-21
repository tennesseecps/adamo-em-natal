import { createContext, useContext } from 'react'
import type { Preferences, Vote } from './collaboration'

export interface CollaborationState {
  preferences: Preferences
  loading: boolean
  error: string
  reload: () => void
  setVote: (id: string, value: Vote | null) => Promise<void>
  setFavorite: (id: string, value: boolean) => Promise<void>
}

export const CollaborationContext =
  createContext<CollaborationState | null>(null)

export function useCollaboration() {
  const context = useContext(CollaborationContext)

  if (!context) {
    throw new Error('CollaborationProvider unavailable')
  }

  return context
}
