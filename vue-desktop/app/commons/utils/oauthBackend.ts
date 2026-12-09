import { resolveWebclientActionUrl } from '@/commons/utils/resolveWebclientActionUrl'

/**
 * Builds the popup URL for OAuth integration connect flows
 * (e.g. Google/Dropbox/Facebook settings).
 *
 * Selected scopes are passed via the `oauth-scopes` cookie before opening the popup.
 */
export function buildOAuthConnectPopupUrl(serviceName: string, _selectedScopes: string[]): string {
  return resolveWebclientActionUrl(`?oauth=${serviceName}-connect`)
}
