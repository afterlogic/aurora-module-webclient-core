import { AUTH_TOKEN_COOKIE_KEY } from '@/commons/config/cookies'
import { getStringSetting } from '@/commons/utils/settings'

const EXPIRED_COOKIE_DATE = 'Thu, 01 Jan 1970 00:00:00 GMT'

/**
 * Clears client-visible AuthToken copies left from older builds (path=/).
 * HttpOnly cookies set by the backend are cleared via Set-Cookie on Logout.
 */
export function removeStaleAuthTokenCookies(): void {
  document.cookie = `${AUTH_TOKEN_COOKIE_KEY}=; path=/; expires=${EXPIRED_COOKIE_DATE}`

  const cookiePath = getStringSetting('Core.CookiePath', '/')

  if (cookiePath !== '' && cookiePath !== '/') {
    document.cookie = `${AUTH_TOKEN_COOKIE_KEY}=; path=${cookiePath}; expires=${EXPIRED_COOKIE_DATE}`
  }
}
