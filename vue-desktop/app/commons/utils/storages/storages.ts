import { UniversalStorage } from './UniversalStorage'
import { CookieStorage } from './CookieStorage'
import { TranslationsStorage } from './TranslationsStorage'
import { AppDataStorage } from './AppDataStorage'
import { OpenPgpStorage } from './OpenPgpStorage'
import { notifyAppDataChanged } from '@/commons/utils/appDataRevision'

export const localStorage = new UniversalStorage(window.localStorage)
export const sessionStorage = new UniversalStorage(window.sessionStorage)
export const cookieStorage = new CookieStorage()
export const appDataStorage = new UniversalStorage('lazy')
export const i18nStorage = new UniversalStorage('lazy')
export const openPgpStorage = new OpenPgpStorage()

let appDataSnapshot: Record<string, unknown> = {}

export const setAppData = (value: Record<string, unknown>) => {
  appDataSnapshot = { ...value }
  appDataStorage.setStorage(new AppDataStorage(appDataSnapshot))
  notifyAppDataChanged()
}

export function patchAppDataSection(
  sectionKey: string,
  patch: Record<string, unknown>,
): void {
  const currentSection = appDataSnapshot[sectionKey]
  const mergedSection =
    currentSection && typeof currentSection === 'object' && !Array.isArray(currentSection)
      ? { ...(currentSection as Record<string, unknown>), ...patch }
      : { ...patch }

  setAppData({
    ...appDataSnapshot,
    [sectionKey]: mergedSection,
  })
}

export const setTranslations = (value: Record<string, unknown>) => {
  i18nStorage.setStorage(new TranslationsStorage(value))
}
