import { authenticatedRequest } from './auth'

export type Vote = 0 | 1 | 2 | 3

export interface Preferences {
  votes: Record<string, Vote>
  favorites: string[]
}

export const voteOptions: { value: Vote; label: string }[] = [
  { value: 3, label: 'Quero muito' },
  { value: 2, label: 'Tenho interesse' },
  { value: 1, label: 'Indiferente' },
  { value: 0, label: 'Prefiro n\u00e3o ir' },
]

export function activityPath(id: string) {
  return `/collaboration/activities/${encodeURIComponent(id)}`
}

export function loadPreferences(
  token: string,
  signal?: AbortSignal,
) {
  return authenticatedRequest<Preferences>(
    token, '/collaboration/me', { signal },
  )
}

export function updateVote(
  token: string,
  id: string,
  value: Vote | null,
) {
  return authenticatedRequest<{
    activity_id: string
    vote: Vote | null
  }>(
    token,
    `${activityPath(id)}/vote`,
    value === null
      ? { method: 'DELETE' }
      : {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ value }),
        },
  )
}

export function updateFavorite(
  token: string,
  id: string,
  favorite: boolean,
) {
  return authenticatedRequest<{
    activity_id: string
    favorite: boolean
  }>(
    token,
    `${activityPath(id)}/favorite`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ favorite }),
    },
  )
}

export interface ActivityComment {
  id: number
  activity_id: string
  participant_id: number
  author: string
  body: string
  created_at: string
}

export interface ActivityCollaboration {
  activity_id: string
  vote: Vote | null
  favorite: boolean
  comments: ActivityComment[]
}

export function loadActivityCollaboration(
  token: string,
  id: string,
  signal?: AbortSignal,
) {
  return authenticatedRequest<ActivityCollaboration>(
    token, activityPath(id), { signal },
  )
}

export function addComment(
  token: string,
  activityId: string,
  body: string,
) {
  return authenticatedRequest<ActivityComment>(
    token,
    `${activityPath(activityId)}/comments`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body }),
    },
  )
}

export function editComment(
  token: string,
  id: number,
  body: string,
) {
  return authenticatedRequest<ActivityComment>(
    token,
    `/collaboration/comments/${id}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body }),
    },
  )
}

export function deleteComment(token: string, id: number) {
  return authenticatedRequest<{ status: string }>(
    token,
    `/collaboration/comments/${id}`,
    { method: 'DELETE' },
  )
}
