import { appDataStorage } from '@/commons/utils/storages/storages'

export interface ModuleErrorResponse {
  ErrorCode?: number
  Module?: string
  [key: string]: unknown
}

type ModuleErrorsMap = Record<string, Record<number, string>>

function getModuleErrorsMap(): ModuleErrorsMap {
  const raw = appDataStorage.getItem('module_errors') as unknown

  if (raw == null || typeof raw !== 'object') {
    return {}
  }

  return raw as ModuleErrorsMap
}

export function getModuleErrorMessage(response: ModuleErrorResponse): string {
  const errorCode = response.ErrorCode
  const moduleName = response.Module

  if (errorCode == null || moduleName == null) {
    return ''
  }

  const moduleMap = getModuleErrorsMap()[moduleName]
  const message = moduleMap?.[errorCode]

  if (typeof message !== 'string' || message.length === 0) {
    return ''
  }

  const replaced = message.replace(/[^%]*%(\w+)%[^%]*/g, (match, found: string) => {
    const value = response[found]

    if (typeof value === 'string' && value.length > 0) {
      return match.replace(`%${found}%`, value)
    }

    return match
  })

  return replaced.length > 0 ? replaced : message
}
