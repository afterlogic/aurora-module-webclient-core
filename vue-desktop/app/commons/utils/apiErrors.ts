import { t } from '@/commons/i18n/i18n'

import { showError } from '@/commons/composables/useReportPanel'

import { getModuleErrorMessage, type ModuleErrorResponse } from './moduleErrors'

interface ApiErrorResponse {
  ErrorCode?: number
  ErrorMessage?: string
  Module?: string
  AuthenticatedUserId?: boolean | number
}

const AUTH_ERROR_CODE = 102
const DATABASE_ERROR_CODE = 104
const LICENSE_PROBLEM_CODE = 105
const DEMO_LIMITATIONS_CODE = 106
const CAPTCHA_ERROR_CODE = 107
const ACCESS_DENIED_CODE = 108
const USER_ALREADY_EXISTS_CODE = 111
const SYSTEM_NOT_CONFIGURED_CODE = 112
const LICENSE_LIMIT_CODE = 115
const CAN_NOT_CHANGE_PASSWORD_CODE = 502
const ACCOUNT_OLD_PASSWORD_NOT_CORRECT_CODE = 1020
const ACCOUNT_ALREADY_EXISTS_CODE = 704
const HELPDESK_USER_NOT_EXISTS_CODE = 807
const DATA_TRANSFER_FAILED_CODE = 1100
const NOT_DISPLAYED_ERROR_CODE = 1155
const PASSWORD_RESET_WRONG_PASSWORD_CODE = 5001

export function getErrorByCode(
  response: ApiErrorResponse,
  defaultErrorText = '',
): string {
  const errorCode = response.ErrorCode
  const responseErrorMessage = response.ErrorMessage ?? ''
  let errorText = getModuleErrorMessage(response as ModuleErrorResponse)

  if (errorCode != null) {
    switch (errorCode) {
      case AUTH_ERROR_CODE:
        errorText = t('COREWEBCLIENT/ERROR_PASS_INCORRECT')
        break
      case DATABASE_ERROR_CODE:
        errorText = t('COREWEBCLIENT/ERROR_DATABASE')
        break
      case LICENSE_PROBLEM_CODE:
        errorText = t('COREWEBCLIENT/ERROR_INVALID_LICENSE')
        break
      case LICENSE_LIMIT_CODE:
        errorText = t('COREWEBCLIENT/ERROR_LICENSE_USERS_LIMIT')
        break
      case DEMO_LIMITATIONS_CODE:
        errorText = t('COREWEBCLIENT/INFO_DEMO_THIS_FEATURE_IS_DISABLED')
        break
      case CAPTCHA_ERROR_CODE:
        errorText = t('COREWEBCLIENT/ERROR_CAPTCHA_IS_INCORRECT')
        break
      case ACCESS_DENIED_CODE:
        if (response.AuthenticatedUserId === 0) {
          errorText = t('COREWEBCLIENT/ERROR_USER_DELETED')
        } else {
          errorText = t('COREWEBCLIENT/ERROR_ACCESS_DENIED')
        }
        break
      case USER_ALREADY_EXISTS_CODE:
        errorText = t('COREWEBCLIENT/ERROR_USER_ALREADY_EXISTS')
        break
      case CAN_NOT_CHANGE_PASSWORD_CODE:
        errorText = t('COREWEBCLIENT/ERROR_UNABLE_CHANGE_PASSWORD')
        break
      case ACCOUNT_OLD_PASSWORD_NOT_CORRECT_CODE:
        errorText = t('COREWEBCLIENT/ERROR_CURRENT_PASSWORD_NOT_CORRECT')
        break
      case ACCOUNT_ALREADY_EXISTS_CODE:
        errorText = t('COREWEBCLIENT/ERROR_ACCOUNT_ALREADY_EXISTS')
        break
      case HELPDESK_USER_NOT_EXISTS_CODE:
        errorText = t('COREWEBCLIENT/ERROR_FORGOT_NO_HELPDESK_ACCOUNT')
        break
      case DATA_TRANSFER_FAILED_CODE:
        errorText = t('COREWEBCLIENT/ERROR_DATA_TRANSFER_FAILED')
        break
      case NOT_DISPLAYED_ERROR_CODE:
        errorText = ''
        break
      case SYSTEM_NOT_CONFIGURED_CODE:
        errorText = t('COREWEBCLIENT/ERROR_SYSTEM_NOT_CONFIGURED')
        break
      case PASSWORD_RESET_WRONG_PASSWORD_CODE:
        errorText = t('STANDARDRESETPASSWORD/ERROR_WRONG_PASSWORD')
        break
      default:
        errorText = defaultErrorText || t('COREWEBCLIENT/ERROR_UNKNOWN')
        break
    }
  } else if (errorText === '') {
    errorText = defaultErrorText || t('COREWEBCLIENT/ERROR_UNKNOWN')
  }

  if (errorText !== '' && responseErrorMessage !== '') {
    errorText += ` (${responseErrorMessage})`
  } else if (errorText === '' && responseErrorMessage !== '') {
    errorText = responseErrorMessage
  }

  return errorText
}

export function showErrorByCode(
  response: ApiErrorResponse,
  defaultErrorText = '',
  disableAutohide = false,
): void {
  const errorText = getErrorByCode(response, defaultErrorText)

  if (errorText !== '') {
    showError(errorText, disableAutohide)
  }
}
