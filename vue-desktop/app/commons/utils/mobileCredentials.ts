import { t } from '@/commons/i18n/i18n'

import { getBoolSetting, getRawSetting, getStringSetting } from '@/commons/utils/settings'
import { getUserPublicId } from '@/commons/utils/user'

function getFirstAccountWithPassLogin(): string {
  const raw = getRawSetting('Mail')

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return ''
  }

  const accounts = (raw as Record<string, unknown>).Accounts

  if (!Array.isArray(accounts)) {
    return ''
  }

  for (const entry of accounts) {
    if (!entry || typeof entry !== 'object') {
      continue
    }

    const incomingLogin = (entry as Record<string, unknown>).IncomingLogin

    if (typeof incomingLogin === 'string' && incomingLogin.trim() !== '') {
      return incomingLogin
    }
  }

  return ''
}

export function getMobileCredentialsHintText(): string {
  const login = getFirstAccountWithPassLogin() || getUserPublicId()

  return t('COREWEBCLIENT/INFO_MOBILE_CREDENTIALS', { LOGIN: login })
}

export function isDemoUser(): boolean {
  return getBoolSetting('CoreWebclient.IsDemo', false)
}

export function isIosDevice(): boolean {
  return /iPad|iPhone|iPod/.test(navigator.userAgent)
}
