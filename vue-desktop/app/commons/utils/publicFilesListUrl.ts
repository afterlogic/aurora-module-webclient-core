import { getLegacyAppBaseUrl, isViteDevServer } from '@/commons/config/api'

/** Public list entry: `?/files-pub/{hash}/list` (not download). */
export const PUBLIC_FILES_LIST_QUERY_RE =
  /^\?\/?files-pub\/[^/?#]+\/list(?:\/|$|\?|#)/i

export function isPublicFilesListQuery(query: string): boolean {
  if (query === '') {
    return false
  }

  const normalized = query.startsWith('?') ? query : `?${query}`

  return PUBLIC_FILES_LIST_QUERY_RE.test(normalized)
}

/** Returns the `?/files-pub/…/list` query from a relative or absolute URL. */
export function extractPublicFilesListQuery(actionUrl: string): string | null {
  if (actionUrl === '') {
    return null
  }

  if (isPublicFilesListQuery(actionUrl)) {
    return actionUrl.startsWith('?') ? actionUrl : `?${actionUrl}`
  }

  if (/^https?:\/\//i.test(actionUrl)) {
    try {
      const url = new URL(actionUrl)

      if (isPublicFilesListQuery(url.search)) {
        return url.search
      }
    } catch {
      return null
    }
  }

  return null
}

/**
 * Legacy webclient root handles `?/files-pub/…/list` via PHP EntryPub
 * (single-file download page or next public folder with bootstrap PublicHash).
 */
export function buildLegacyPublicFilesListUrl(location: Location = window.location): string {
  const base = getLegacyAppBaseUrl()
  const search = location.search.startsWith('?') ? location.search : `?${location.search}`

  return `${base}/${search}${location.hash}`
}

/**
 * The development server delegates public files lists to the PHP entry.
 */
export function redirectPublicFilesListToLegacyIfNeeded(
  location: Location = window.location,
): boolean {
  if (!isViteDevServer() || !isPublicFilesListQuery(location.search)) {
    return false
  }

  window.location.replace(buildLegacyPublicFilesListUrl(location))

  return true
}
