import { getLegacyAppBaseUrl, isViteDevServer } from '@/commons/config/api'

/**
 * Resolves legacy backend action URLs (?download-file/..., ?mail-attachment/...,
 * ?file-cache/..., ?calendar-download/..., ?/files-pub/.../download, …)
 * against the legacy webclient root ({@link getLegacyAppBaseUrl} / API_PATH).
 *
 * Public share links that open the Vue SPA (?calendar-pub=…, ?/files-pub/…/list)
 * must use {@link resolvePublicAppUrl} instead.
 *
 * In Vite dev, action URLs must stay on the SPA origin so `vite.webclientEntryProxy`
 * can forward them to PHP. Direct requests to `VITE_WEBCLIENT_BACKEND_ORIGIN` break
 * downloads (hidden iframe + `X-Frame-Options: SAMEORIGIN`) and drop dev cookies.
 */
function getWebclientActionBaseUrl(): string {
  if (isViteDevServer() && typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin
  }

  return getLegacyAppBaseUrl()
}

export function resolveWebclientActionUrl(actionUrl: string): string {
  if (actionUrl === '') {
    return ''
  }

  if (/^https?:\/\//i.test(actionUrl) || actionUrl.startsWith('data:') || actionUrl.startsWith('blob:')) {
    return actionUrl
  }

  const base = getWebclientActionBaseUrl()

  if (actionUrl.startsWith('?')) {
    return `${base}/${actionUrl}`
  }

  if (actionUrl.startsWith('/')) {
    // Host-root absolute path — keep as-is (may intentionally differ from API_PATH).
    if (typeof window !== 'undefined' && window.location?.origin) {
      return `${window.location.origin}${actionUrl}`
    }

    return actionUrl
  }

  return `${base}/${actionUrl}`
}
