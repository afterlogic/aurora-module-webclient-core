import { removeStaleAuthTokenCookies } from '@/commons/utils/authCookie'
import { getRequestParam } from '@/commons/utils/url'

export function clearAndReloadLocation(onlyReload = false, clearSearch = false): void {
  if (!onlyReload && (window.location.search !== '' || window.location.hash !== '')) {
    let newHref = window.location.pathname

    if (!clearSearch && window.location.search !== '') {
      newHref += window.location.search
    }

    history.replaceState('', document.title, newHref)
    window.location.reload()
  } else {
    window.location.reload()
  }
}

export function reloadAfterLogin(): void {
  removeStaleAuthTokenCookies()

  const shouldClearSearch =
    window.location.search !== '' &&
    getRequestParam('reset-pass') === null &&
    getRequestParam('invite-auth') === null &&
    getRequestParam('oauth') === null &&
    getRequestParam('verify-security-key') === null

  clearAndReloadLocation(false, shouldClearSearch)
}
