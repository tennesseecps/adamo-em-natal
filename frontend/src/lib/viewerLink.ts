import { loginViewer } from './auth'
import type { ViewerSession } from './auth'

// Capture before React renders; never retain the key in browser history.
function captureKey(): string | null {
  const hash = window.location.hash
  const match = /^#\/?agenda\?(.*)$/.exec(hash)
  if (!match) return null
  const params = new URLSearchParams(match[1])
  if (!params.has('chave')) return null
  const keys = params.getAll('chave')
  window.history.replaceState(window.history.state, '', '#/agenda')
  return keys.length === 1 ? keys[0] : ''
}

let key = captureKey()
let attempt: Promise<ViewerSession> | null = null

export function discardViewerLink() {
  key = null
}

// Share the request across React StrictMode's effect replay.
export function consumeViewerLink(): Promise<ViewerSession> | null {
  if (attempt) return attempt
  if (key === null) return null
  const code = key
  key = null
  attempt = code.length >= 32 && code.length <= 256
    ? loginViewer(code)
    : Promise.reject(new Error('Invalid visitor link'))
  return attempt
}