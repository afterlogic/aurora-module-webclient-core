import type { ResultObject } from '@/api/ajax'
import { showError } from '@/commons/composables/useReportPanel'
import { t } from '@/commons/i18n/i18n'
import {
  AUTH_ERROR_CODE,
  MAIL_CREDENTIALS_ERROR_CODE,
  NOT_DISPLAYED_ERROR_CODE,
} from '@/commons/utils/apiErrorCodes'
import { isLoggedIn } from '@/commons/utils/auth'
import { getBoolSetting, getRawSetting, getStringSetting } from '@/commons/utils/settings'

function stripTags(html: string): string {
  return html.replace(/<[^>]*>/gim, '')
}

function parseMailAccountEmail(accountId: number): string {
  const raw = getRawSetting('Mail.Accounts')

  if (!Array.isArray(raw)) {
    return ''
  }

  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') {
      continue
    }

    const record = entry as Record<string, unknown>
    const id = typeof record.AccountID === 'number' ? record.AccountID : Number(record.AccountID)
    const email = typeof record.Email === 'string' ? record.Email : ''

    if (id === accountId && email !== '') {
      return email
    }
  }

  return ''
}

function isDefaultMailAccount(email: string): boolean {
  const allowDefaultAccount = getBoolSetting('Mail.AllowDefaultAccountForUser', true)
  const userPublicId = getStringSetting('User.PublicId', '')

  return allowDefaultAccount && email !== '' && email === userPublicId
}

export function processMailApiResponse<R, SR>(
  response: ResultObject<R, SR>,
): ResultObject<R, SR> {
  if (
    response.Result !== false &&
    response.Result !== null &&
    response.Result !== undefined
  ) {
    return response
  }

  if (response.ErrorCode !== MAIL_CREDENTIALS_ERROR_CODE || !isLoggedIn()) {
    return response
  }

  const errorMessage = response.ErrorMessage ?? ''
  const [accountIdPart, ...messageParts] = errorMessage.split(':')
  const accountId = Number(accountIdPart)
  const serverMessage = messageParts.join(':')
  const email = parseMailAccountEmail(accountId)

  if (email !== '' && isDefaultMailAccount(email)) {
    return {
      ...response,
      Result: false as R,
      ErrorCode: AUTH_ERROR_CODE,
    }
  }

  if (email !== '') {
    let resultError = t('MAILWEBCLIENT/ERROR_CREDENTIALS_INCORRECT', { EMAIL: email })

    if (serverMessage !== '') {
      resultError += ` (${stripTags(serverMessage)})`
    }

    showError(resultError, true)

    return {
      ...response,
      Result: false as R,
      ErrorCode: NOT_DISPLAYED_ERROR_CODE,
    }
  }

  return response
}
