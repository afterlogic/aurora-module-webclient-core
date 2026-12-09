import { getLegacyAppBaseUrl, isViteDevServer } from '@/commons/config/api'

/** Public webclient base without a trailing slash. */
export function getSpaAppBaseUrl(): string {
  return isViteDevServer() ? window.location.origin : getLegacyAppBaseUrl()
}
