import { getLegacyAppBaseUrl } from '@/commons/config/api'
import { getSpaAppBaseUrl } from '@/commons/utils/spaAppPath'

import { extractPublicFilesListQuery } from './publicFilesListUrl'

/**
 * Public SPA entry query shapes for the next client.
 * `files-pub/…/list` is handled by the legacy PHP entry — see {@link isPublicFilesListQuery}.
 * Downloads under `?/files-pub/…/download` are intentionally excluded.
 */
const PUBLIC_SPA_QUERY_RE = /^\?calendar-pub=/i

/**
 * If `actionUrl` is an absolute legacy URL for a public SPA entry, return its
 * query(+hash) form so it can be re-based onto {@link getSpaAppBaseUrl}.
 */
function toPublicSpaActionPath(actionUrl: string): string | null {
  if (PUBLIC_SPA_QUERY_RE.test(actionUrl)) {
    return actionUrl
  }

  if (!/^https?:\/\//i.test(actionUrl)) {
    return null
  }

  try {
    const url = new URL(actionUrl)
    const queryWithHash = `${url.search}${url.hash}`

    if (PUBLIC_SPA_QUERY_RE.test(queryWithHash) || PUBLIC_SPA_QUERY_RE.test(url.search)) {
      return queryWithHash.startsWith('?') ? queryWithHash : url.search
    }
  } catch {
    return null
  }

  return null
}

function resolveLegacyPublicFilesListUrl(queryPath: string): string {
  const base = getLegacyAppBaseUrl()
  const query = queryPath.startsWith('?') ? queryPath : `?${queryPath}`

  return `${base}/${query}`
}

/**
 * Resolves public entry URLs (`?calendar-pub=…`, `?/files-pub/…/list`, …).
 *
 * In production both links go to the PHP entry, which selects the desktop client.
 *
 * For backend downloads/thumbnails use {@link resolveWebclientActionUrl}.
 */
export function resolvePublicAppUrl(actionUrl: string): string {
  if (actionUrl === '') {
    return ''
  }

  if (actionUrl.startsWith('data:') || actionUrl.startsWith('blob:')) {
    return actionUrl
  }

  const rewritten = toPublicSpaActionPath(actionUrl)
  const path = rewritten ?? actionUrl

  const filesListQuery =
    extractPublicFilesListQuery(path) ?? extractPublicFilesListQuery(actionUrl)

  if (filesListQuery != null) {
    return resolveLegacyPublicFilesListUrl(filesListQuery)
  }

  if (rewritten == null && /^https?:\/\//i.test(actionUrl)) {
    return actionUrl
  }

  const base = getSpaAppBaseUrl()

  if (path.startsWith('?')) {
    return `${base}/${path}`
  }

  if (path.startsWith('/')) {
    if (typeof window !== 'undefined' && window.location?.origin) {
      return `${window.location.origin}${path}`
    }

    return path
  }

  return `${base}/${path}`
}
