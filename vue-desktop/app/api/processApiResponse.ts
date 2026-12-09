import type { ResultObject } from '@/api/ajax'
import { showError } from '@/commons/composables/useReportPanel'
import { t } from '@/commons/i18n/i18n'
import {
  AUTH_ERROR_CODE,
  INVALID_TOKEN_ERROR_CODE,
  NOT_DISPLAYED_ERROR_CODE,
} from '@/commons/utils/apiErrorCodes'
import { isLoggedIn } from '@/commons/utils/auth'
import { getNumberSetting } from '@/commons/utils/settings'
import { processMailApiResponse } from '@/api/mailApiResponse'

/**
 * Dynamic import avoids a static cycle:
 * ajax → processApiResponse → useLogout → ajax
 */
function forceLogoutAndGotoLogin(): void {
  void import('@/commons/composables/useLogout').then(({ logoutAndGotoLogin }) => {
    void logoutAndGotoLogin()
  })
}

export interface ApiRequestContext {
  module: string
  method: string
}

export function isFailedApiResult(result: unknown): boolean {
  return result === false || result === null || result === undefined
}

export function shouldDisplayApiError(errorCode: number | undefined): boolean {
  return (
    errorCode !== INVALID_TOKEN_ERROR_CODE &&
    errorCode !== AUTH_ERROR_CODE &&
    errorCode !== NOT_DISPLAYED_ERROR_CODE
  )
}

function getAuthenticatedUserId(value: boolean | number | undefined): number {
  if (typeof value === 'number') {
    return value
  }

  if (value === true) {
    return 1
  }

  return 0
}

function handleAuthenticatedUserConflict(): void {
  const confirmed = window.confirm(t('COREWEBCLIENT/ERROR_AUTHENTICATED_USER_CONFLICT'))

  if (confirmed) {
    forceLogoutAndGotoLogin()
  }
}

function handleInvalidToken(onStopRequests: () => void): void {
  onStopRequests()

  const reloadHandler = 'window.location.reload(); return false;'
  const message = t('COREWEBCLIENT/ERROR_TOKEN_PROBLEM_HTML', { RELOAD_FUNC: reloadHandler })

  showError(message, true, true)
}

function handleAuthError(request: ApiRequestContext): void {
  if (!isLoggedIn()) {
    return
  }

  if (request.module === 'Core' && request.method === 'Logout') {
    return
  }

  forceLogoutAndGotoLogin()
}

export function processApiResponse<R, SR>(
  response: ResultObject<R, SR>,
  request: ApiRequestContext,
  onStopRequests: () => void,
): ResultObject<R, SR> {
  const authenticatedUserId = getAuthenticatedUserId(response.AuthenticatedUserId)
  const currentUserId = getNumberSetting('User.Id', 0)

  if (
    isLoggedIn() &&
    authenticatedUserId !== 0 &&
    currentUserId !== 0 &&
    authenticatedUserId !== currentUserId
  ) {
    handleAuthenticatedUserConflict()
  }

  let processed = response

  if (request.module === 'Mail') {
    processed = processMailApiResponse(processed)
  }

  if (!isFailedApiResult(processed.Result)) {
    return processed
  }

  switch (processed.ErrorCode) {
    case INVALID_TOKEN_ERROR_CODE:
      handleInvalidToken(onStopRequests)
      break
    case AUTH_ERROR_CODE:
      handleAuthError(request)
      break
    default:
      break
  }

  return {
    ...processed,
    Result: false as R,
  }
}
