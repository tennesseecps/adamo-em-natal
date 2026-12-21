export const API_BASE_URL =
  'https://adamo-api.tennesseelabs.com.br'

export interface ApiHealth {
  status: string
  service: string
  version: string
  database: string
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const timeout = AbortSignal.timeout(5000)
  const signal = options.signal
    ? AbortSignal.any([options.signal, timeout])
    : timeout

  const response = await fetch(
    `${API_BASE_URL}${path}`,
    {
      ...options,
      signal,
      cache: 'no-store',
    },
  )

  if (!response.ok) {
    throw new Error(`API HTTP ${response.status}`)
  }

  return (await response.json()) as T
}

export async function checkApi(
  signal?: AbortSignal,
): Promise<boolean> {
  const health = await apiRequest<ApiHealth>(
    '/health',
    { signal },
  )

  return (
    health.status === 'ok' &&
    health.service === 'adamo-em-natal' &&
    health.database === 'ok'
  )
}
