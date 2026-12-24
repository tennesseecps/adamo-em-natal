export const API_BASE_URL =
  'https://adamo-api.tennesseelabs.com.br'

export interface ApiHealth {
  status: string
  service: string
  version: string
  database: string
}

const REQUEST_TIMEOUT_MS = 15000
const RETRY_DELAYS_MS = [1000, 2000]
const RETRYABLE_STATUS = new Set([
  408, 429, 500, 502, 503, 504,
])

class ApiHttpError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`API HTTP ${status}`)
    this.status = status
    this.name = 'ApiHttpError'
  }
}

function cancellationError(): DOMException {
  return new DOMException('Request cancelled', 'AbortError')
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(cancellationError())
      return
    }

    function cleanup() {
      clearTimeout(timer)
      signal?.removeEventListener('abort', cancel)
    }

    function cancel() {
      cleanup()
      reject(cancellationError())
    }

    const timer = setTimeout(() => {
      cleanup()
      resolve()
    }, ms)

    signal?.addEventListener('abort', cancel, { once: true })
  })
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase()
  const maxAttempts = method === 'GET'
    ? RETRY_DELAYS_MS.length + 1
    : 1

  const externalSignal = options.signal ?? undefined

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (externalSignal?.aborted) {
      throw cancellationError()
    }

    const controller = new AbortController()
    const started = Date.now()
    let timedOut = false
    let retry = false

    function cancel() {
      controller.abort()
    }

    externalSignal?.addEventListener(
      'abort', cancel, { once: true },
    )

    const timer = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, REQUEST_TIMEOUT_MS)

    try {
      const response = await fetch(
        `${API_BASE_URL}${path}`,
        {
          ...options,
          signal: controller.signal,
          cache: 'no-store',
        },
      )

      if (!response.ok) {
        throw new ApiHttpError(response.status)
      }

      return (await response.json()) as T
    } catch (error) {
      if (externalSignal?.aborted) {
        throw cancellationError()
      }

      const transient =
        timedOut ||
        error instanceof TypeError ||
        (
          error instanceof ApiHttpError &&
          RETRYABLE_STATUS.has(error.status)
        )

      retry = transient && attempt < maxAttempts

      const errorType = timedOut
        ? 'timeout'
        : error instanceof ApiHttpError
          ? `HTTP ${error.status}`
          : error instanceof TypeError
            ? 'network'
            : 'unexpected'

      console.warn('[adamo-api]', {
        method,
        endpoint: path.split('?')[0].replace(
          /\/\d+(?=\/|$)/g, '/:id',
        ),
        attempt,
        durationMs: Date.now() - started,
        errorType,
        retry,
      })

      if (!retry) {
        if (timedOut) {
          throw new Error('API request timeout')
        }
        throw error
      }
    } finally {
      clearTimeout(timer)
      externalSignal?.removeEventListener('abort', cancel)
    }

    if (retry) {
      await wait(
        RETRY_DELAYS_MS[attempt - 1],
        externalSignal,
      )
    }
  }

  throw new Error('API request failed')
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
