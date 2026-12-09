import { getLegacyAppBaseUrl } from '@/commons/config/api'

/**
 * Legacy webclient application path (not the next-dist SPA path).
 * Used for Mobile Sync / Mobile Apps server URL display.
 *
 * Reference (legacy) `UrlUtils.getAppPath()` returns
 * `origin + window.location.pathname`, which always ends in `/` (the app's
 * own directory path) — displayed as e.g. `http://localhost:8081/aurora-corporate-8/`.
 * `getLegacyAppBaseUrl()` deliberately strips that trailing slash for its
 * action-URL callers (which append their own `/${actionUrl}`), so it must be
 * added back here for display use, or these URLs render one path segment
 * short of legacy's.
 */
export function getAppPath(): string {
  const base = getLegacyAppBaseUrl()

  return base.endsWith('/') ? base : `${base}/`
}
