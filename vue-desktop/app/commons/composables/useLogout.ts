import { getAjax } from '@/api/ajax'
import { useModal } from '@/commons/composables/useModal'
import { t } from '@/commons/i18n/i18n'
import { useSettingsStore } from '@/commons/store'
import { removeStaleAuthTokenCookies } from '@/commons/utils/authCookie'
import {
  appHasUnsavedChanges,
  discardScreenUnsavedChanges,
} from '@/commons/utils/unsavedChangesRegistry'
import { clearAndReloadLocation } from '@/commons/utils/reload'

export interface LogoutEventParams {
  logoutPromises: Promise<void>[]
}

type LogoutEventListener = (params: LogoutEventParams) => void

const logoutListeners = new Set<LogoutEventListener>()

export function subscribeLogout(listener: LogoutEventListener): () => void {
  logoutListeners.add(listener)

  return () => {
    logoutListeners.delete(listener)
  }
}

async function continueLogout(): Promise<void> {
  const eventParams: LogoutEventParams = {
    logoutPromises: [],
  }

  for (const listener of logoutListeners) {
    listener(eventParams)
  }

  if (eventParams.logoutPromises.length > 0) {
    try {
      await Promise.all(eventParams.logoutPromises)
    } catch {
      // A module rejected logout.
      return
    }
  }

  await logoutAndGotoLogin()
}

/**
 * Logs the user out after optional discard confirmation for unsaved changes.
 * Matches legacy `App.logout()`.
 */
export async function logout(): Promise<void> {
  if (appHasUnsavedChanges()) {
    const modal = useModal()

    try {
      await modal.confirm({
        message: t('COREWEBCLIENT/CONFIRM_DISCARD_CHANGES'),
      })
    } catch {
      return
    }

    discardScreenUnsavedChanges()
  }

  await continueLogout()
}

/**
 * Forces logout and redirects to the login page without unsaved-changes checks.
 * Matches legacy `App.logoutAndGotoLogin()`.
 */
export async function logoutAndGotoLogin(): Promise<void> {
  const settingsStore = useSettingsStore()
  const customLogoutUrl = settingsStore.getString('CoreWebclient.CustomLogoutUrl', '')
  const ajax = getAjax()

  const logoutRequest = ajax.post({
    module: 'Core',
    method: 'Logout',
    parameters: {},
  })

  ajax.stopSendRequests()

  try {
    await logoutRequest
  } catch {
    // Proceed with client-side cleanup even if the request fails.
  }

  // Drop any legacy client-written AuthToken copies; HttpOnly cookie is cleared by the API.
  removeStaleAuthTokenCookies()

  if (customLogoutUrl !== '') {
    window.location.href = customLogoutUrl
    return
  }

  // Legacy: UrlUtils.clearAndReloadLocation(Browser.ie8AndBelow, true).
  // Modern browsers pass onlyReload=false so hash/search are cleared first.
  clearAndReloadLocation(false, true)
}
