import { authenticatedRequest } from './auth'

export interface RankingItem {
  activity_id: string
  score: number
  distribution: Record<'0' | '1' | '2' | '3', number>
  voted_count: number
  pending_count: number
  favorite_count: number
  rank: number | null
}

export interface RankingResult {
  participant_count: number
  maximum_score: number
  activity_count: number
  items: RankingItem[]
}

export function loadRanking(
  token: string,
  signal?: AbortSignal,
) {
  return authenticatedRequest<RankingResult>(
    token,
    '/collaboration/ranking',
    { signal },
  )
}
