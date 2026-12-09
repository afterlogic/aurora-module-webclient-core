import {
  AURORA_LANG_ON_LOGIN_COOKIE_KEY,
  AURORA_SELECTED_LANG_COOKIE_KEY,
} from '@/commons/config/cookies'
import { cookieStorage } from '@/commons/utils/storages/storages'

export function getBootstrapLanguage(): string {
  return (
    cookieStorage.getItem(AURORA_SELECTED_LANG_COOKIE_KEY) ??
    cookieStorage.getItem(AURORA_LANG_ON_LOGIN_COOKIE_KEY) ??
    ''
  )
}

export function setBootstrapLanguageCookies(language: string): void {
  if (language === '') {
    return
  }

  const options = { expiresDays: 30 }

  cookieStorage.setItem(AURORA_LANG_ON_LOGIN_COOKIE_KEY, language, options)
  cookieStorage.setItem(AURORA_SELECTED_LANG_COOKIE_KEY, language, options)
}

export function getLanguageRequestParameters(language: string): { Language: string } | Record<string, never> {
  return language === '' ? {} : { Language: language }
}
