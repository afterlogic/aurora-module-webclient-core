import { appDataStorage } from '@/commons/utils/storages/storages'

export function isEmptyString(value: unknown): boolean {
  return typeof value !== 'string' || value.trim().length === 0
}

export function getRawSetting(key: string): unknown {
  return appDataStorage.getItem(key)
}

export function getStringSetting(key: string, defaultValue = ''): string {
  const value = getRawSetting(key)

  if (typeof value === 'string') {
    return value
  }

  if (value == null) {
    return defaultValue
  }

  return String(value)
}

export function getBoolSetting(key: string, defaultValue: boolean): boolean {
  return readBoolean(getRawSetting(key), defaultValue)
}

export function readBoolean(value: unknown, defaultValue: boolean): boolean {
  if (value === true || value === 'true' || value === 'True') {
    return true
  }

  if (value === false || value === 'false' || value === 'False') {
    return false
  }

  return defaultValue
}

export function getNumberSetting(key: string, defaultValue: number): number {
  const value = getRawSetting(key)

  if (typeof value === 'number') {
    return value
  }

  if (typeof value === 'string' && value.length > 0) {
    const parsed = Number(value)

    return Number.isNaN(parsed) ? defaultValue : parsed
  }

  return defaultValue
}

export function isClientModuleAvailable(moduleName: string): boolean {
  const raw = getRawSetting('Core.AvailableClientModules') as unknown

  if (!Array.isArray(raw)) {
    return false
  }

  return raw.includes(moduleName)
}

export function isServerModuleAvailable(moduleName: string): boolean {
  const backendModules = getRawSetting('Core.AvailableBackendModules') as unknown

  if (Array.isArray(backendModules) && backendModules.includes(moduleName)) {
    return true
  }

  return isClientModuleAvailable(moduleName)
}

export function isMobileView(): boolean {
  return getNumberSetting('CoreWebclient.IsMobile', -1) === 1
}
