/**
 * Host-root path of the legacy webclient that serves dynamic content
 * (thumbnails, attachments, downloads, raw files, JSON API).
 *
 * PHP provides the installation path at runtime. In development the proxy
 * uses the path configured through VITE_API_PATH.
 *
 * Examples: `/aurora-corporate-8/`, `/`
 */
function normalizeApiPath(path: string): string {
  if (path === '' || path === '/') {
    return '/'
  }

  const withLeading = path.startsWith('/') ? path : `/${path}`

  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`
}

const installPath = typeof document === 'undefined'
  ? undefined
  : document.querySelector<HTMLMetaElement>('meta[name="aurora-install-path"]')?.content

export const API_PATH = normalizeApiPath(installPath ?? import.meta.env.VITE_API_PATH ?? '/')

export const isIntegratedDesktop = installPath !== undefined

/** Legacy JSON API entry, relative to {@link API_PATH}. */
export const API_ENTRY_PATH = '?/Api/'

export function isViteDevServer(): boolean {
  return import.meta.env.DEV && typeof window !== 'undefined' && !!window.location
}

/**
 * Base URL for JSON API POST/GET (`Core.Login`, module methods, uploads via Api).
 * Dev: Vite proxy. Prod: `{API_PATH}?/Api/`.
 */
export function getApiBaseUrl(): string {
  if (isViteDevServer()) {
    return '/backend'
  }

  return `${API_PATH}${API_ENTRY_PATH}`
}

function getLegacyBackendOrigin(): string {
  const configuredOrigin = isIntegratedDesktop ? undefined : (
    import.meta.env.VITE_WEBCLIENT_BACKEND_ORIGIN ||
    import.meta.env.VITE_OAUTH_BACKEND_ORIGIN
  )

  if (configuredOrigin) {
    return configuredOrigin.replace(/\/$/, '')
  }

  if (import.meta.env.DEV) {
    return 'http://localhost:8081'
  }

  if (typeof window !== 'undefined' && window.location) {
    return window.location.origin || `${window.location.protocol}//${window.location.host}`
  }

  return 'http://localhost:8081'
}

/**
 * Absolute base for legacy webclient actions (`?download-file/…`, `?mail-attachment/…`, …).
 * Always targets the PHP legacy root (`{origin}{API_PATH}`), never the next-dist SPA path.
 */
export function getLegacyAppBaseUrl(): string {
  const origin = getLegacyBackendOrigin()

  if (API_PATH === '/') {
    return origin
  }

  return `${origin}${API_PATH.replace(/\/$/, '')}`
}
