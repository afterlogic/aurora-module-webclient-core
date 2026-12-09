import {
  getStringSetting,
  isClientModuleAvailable as isClientModuleAvailableFromSettings,
} from '@/commons/utils/settings'

const STANDARD_LOGIN_FORM_MODULE = 'StandardLoginFormWebclient'
const MAIL_LOGIN_FORM_MODULE = 'MailLoginFormWebclient'

const DEFAULT_STANDARD_HASH = 'login'
const DEFAULT_MAIL_HASH = 'mail'

export interface LoginFormSettingsReader {
  isClientModuleAvailable(moduleName: string): boolean
  getString(key: string, defaultValue?: string): string
}

export function getActiveLoginFormModule(settingsStore?: LoginFormSettingsReader): string {
  if (settingsStore !== undefined) {
    if (settingsStore.isClientModuleAvailable(STANDARD_LOGIN_FORM_MODULE)) {
      return STANDARD_LOGIN_FORM_MODULE
    }

    if (settingsStore.isClientModuleAvailable(MAIL_LOGIN_FORM_MODULE)) {
      return MAIL_LOGIN_FORM_MODULE
    }

    return STANDARD_LOGIN_FORM_MODULE
  }

  if (isClientModuleAvailableFromSettings(STANDARD_LOGIN_FORM_MODULE)) {
    return STANDARD_LOGIN_FORM_MODULE
  }

  if (isClientModuleAvailableFromSettings(MAIL_LOGIN_FORM_MODULE)) {
    return MAIL_LOGIN_FORM_MODULE
  }

  return STANDARD_LOGIN_FORM_MODULE
}

export function isMailLoginFormActive(settingsStore?: LoginFormSettingsReader): boolean {
  return getActiveLoginFormModule(settingsStore) === MAIL_LOGIN_FORM_MODULE
}

export function getActiveLoginFormHashModuleName(settingsStore?: LoginFormSettingsReader): string {
  const moduleName = getActiveLoginFormModule(settingsStore)
  const defaultHash = moduleName === MAIL_LOGIN_FORM_MODULE ? DEFAULT_MAIL_HASH : DEFAULT_STANDARD_HASH

  if (settingsStore !== undefined) {
    return settingsStore.getString(`${moduleName}.HashModuleName`, defaultHash)
  }

  return getStringSetting(`${moduleName}.HashModuleName`, defaultHash)
}

export function getActiveLoginFormSettingKey(
  settingsStore: LoginFormSettingsReader | undefined,
  settingName: string,
): string {
  return `${getActiveLoginFormModule(settingsStore)}.${settingName}`
}
