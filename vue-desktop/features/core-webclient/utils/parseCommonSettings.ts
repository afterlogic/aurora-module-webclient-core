import type { LanguageItem } from '@/commons/store/settings.store'
import { getRawSetting } from '@/commons/utils/settings'

import { TimeFormat, type TimeFormatValue, parseTimeFormat } from './timeFormat'

export type DesktopClientPreference = 'vue' | 'legacy' | 'inherit'

export interface CommonSettings {
  siteName: string
  theme: string
  desktopClientPreference: DesktopClientPreference
  showUISwitcher: boolean
  mobileTheme: string
  language: string
  autoRefreshIntervalMinutes: number
  timeFormat: TimeFormatValue
  dateFormat: string
  allowDesktopNotifications: boolean
  userSelectsDateFormat: boolean
  themeList: string[]
  mobileThemeList: string[]
  languageList: LanguageItem[]
  dateFormatList: string[]
}

function readSection(raw: unknown): Record<string, unknown> {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    return raw as Record<string, unknown>
  }

  return {}
}

function readString(value: unknown, defaultValue = ''): string {
  return typeof value === 'string' ? value : defaultValue
}

function readBool(value: unknown, defaultValue: boolean): boolean {
  if (value === true || value === 'true' || value === 'True') {
    return true
  }

  if (value === false || value === 'false' || value === 'False') {
    return false
  }

  return defaultValue
}

function readPositiveInt(value: unknown, defaultValue: number): number {
  const parsed = typeof value === 'number' ? value : Number(value)

  if (!Number.isFinite(parsed) || parsed < 0) {
    return defaultValue
  }

  return Math.trunc(parsed)
}

function readStringArray(value: unknown, defaultValue: string[] = []): string[] {
  if (!Array.isArray(value)) {
    return defaultValue
  }

  return value.filter((entry): entry is string => typeof entry === 'string')
}

function readLanguageList(value: unknown): LanguageItem[] {
  if (!Array.isArray(value)) {
    return []
  }

  return value
    .map((entry): LanguageItem | null => {
      if (!entry || typeof entry !== 'object') {
        return null
      }

      const record = entry as Record<string, unknown>
      const name = typeof record.name === 'string' ? record.name : ''
      const languageValue = typeof record.value === 'string' ? record.value : ''

      if (name === '' || languageValue === '') {
        return null
      }

      return { name, value: languageValue }
    })
    .filter((entry): entry is LanguageItem => entry != null)
}

function resolveGlobalLanguage(languageList: LanguageItem[], savedLanguage: string): string {
  const found = languageList.find((language) => language.value === savedLanguage)

  if (found) {
    return found.value
  }

  const english = languageList.find((language) => language.value === 'English')

  if (english) {
    return english.value
  }

  return languageList[0]?.value ?? ''
}

function resolveGlobalTheme(themeList: string[], savedTheme: string): string {
  if (themeList.includes(savedTheme)) {
    return savedTheme
  }

  if (themeList.includes('Default')) {
    return 'Default'
  }

  return themeList[0] ?? ''
}

export function parseCommonSettings(rawCore: unknown, rawCoreWebclient: unknown, rawCoreMobile: unknown): CommonSettings {
  const core = readSection(rawCore)
  const coreWebclient = readSection(rawCoreWebclient)
  const coreMobile = readSection(rawCoreMobile)

  const dateFormat = readString(core.DateFormat, 'DD/MM/YYYY')
  let dateFormatList = readStringArray(core.DateFormatList, [dateFormat])

  if (!dateFormatList.includes(dateFormat)) {
    dateFormatList = [dateFormat, ...dateFormatList]
  }

  const languageList = readLanguageList(coreWebclient.LanguageListWithNames)
  const themeList = readStringArray(coreWebclient.ThemeList, ['Default'])
  const mobileThemeList = readStringArray(coreMobile.ThemeList, ['Default'])

  const savedLanguage = readString(core.Language, 'English')
  const savedTheme = readString(coreWebclient.Theme, 'Default')
  const savedMobileTheme = readString(coreMobile.Theme, 'Default')
  const desktopClientPreference = coreWebclient.DesktopClientPreference

  return {
    siteName: readString(core.SiteName, ''),
    theme: resolveGlobalTheme(themeList, savedTheme),
    desktopClientPreference:
      desktopClientPreference === 'vue' || desktopClientPreference === 'legacy'
        ? desktopClientPreference
        : 'inherit',
    showUISwitcher: readBool(coreWebclient.ShowUISwitcher, false),
    mobileTheme: resolveGlobalTheme(mobileThemeList, savedMobileTheme),
    language: resolveGlobalLanguage(languageList, savedLanguage),
    autoRefreshIntervalMinutes: readPositiveInt(coreWebclient.AutoRefreshIntervalMinutes, 1),
    timeFormat: parseTimeFormat(core.TimeFormat, TimeFormat.F24),
    dateFormat,
    allowDesktopNotifications: readBool(coreWebclient.AllowDesktopNotifications, false),
    userSelectsDateFormat: readBool(core.UserSelectsDateFormat, false),
    themeList,
    mobileThemeList,
    languageList,
    dateFormatList,
  }
}

export function parseCommonSettingsFromBootstrap(): CommonSettings {
  return parseCommonSettings(
    getRawSetting('Core'),
    getRawSetting('CoreWebclient'),
    getRawSetting('CoreMobileWebclient'),
  )
}
