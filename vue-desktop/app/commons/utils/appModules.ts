import {
  APP_MODULES,
  CLIENT_MODULE_TO_APP_MODULE_ID,
  HEADER_MODULE_IDS,
  type AppModuleId,
} from '@/commons/config/appModules'
import { getBoolSetting, getRawSetting, isClientModuleAvailable } from '@/commons/utils/settings'

function isCalendarTasksAllowed(): boolean {
  return getBoolSetting('Calendar.AllowTasks', false)
}

export function isAppModuleConfigured(moduleId: AppModuleId): boolean {
  const config = APP_MODULES[moduleId]

  if (!config.enabled) {
    return false
  }

  if (!isClientModuleAvailable(config.clientModule)) {
    return false
  }

  if (moduleId === 'tasks' && !isCalendarTasksAllowed()) {
    return false
  }

  return true
}

export function getAppModuleHashRoute(moduleId: AppModuleId): string {
  return APP_MODULES[moduleId].hashRoute
}

function parseHeaderModulesOrder(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.filter((entry): entry is string => typeof entry === 'string')
  }

  if (typeof raw === 'string' && raw !== '') {
    try {
      const parsed = JSON.parse(raw) as unknown

      if (Array.isArray(parsed)) {
        return parsed.filter((entry): entry is string => typeof entry === 'string')
      }
    } catch {
      return []
    }
  }

  return []
}

/**
 * Legacy ModulesManager builds header tabs in Core.AvailableClientModules order.
 * When HeaderModulesOrder is empty, that registration order is kept as-is.
 */
export function getLegacyHeaderRegistrationOrder(): AppModuleId[] {
  const raw = getRawSetting('Core.AvailableClientModules')
  const order: AppModuleId[] = []

  if (Array.isArray(raw)) {
    for (const entry of raw) {
      if (typeof entry !== 'string') {
        continue
      }

      const moduleId = CLIENT_MODULE_TO_APP_MODULE_ID[entry]

      if (moduleId && !order.includes(moduleId)) {
        order.push(moduleId)
      }
    }
  }

  for (const moduleId of HEADER_MODULE_IDS) {
    if (!order.includes(moduleId)) {
      order.push(moduleId)
    }
  }

  return order.filter((moduleId) => moduleId !== 'tasks' || isCalendarTasksAllowed())
}

function sortByHeaderModulesOrder(
  baseOrder: AppModuleId[],
  configured: string[],
): AppModuleId[] {
  const normalizedConfigured = configured.map((entry) => entry.toLowerCase())
  const fallbackIndex = normalizedConfigured.length

  return [...baseOrder].sort((left, right) => {
    const leftIndex = normalizedConfigured.indexOf(left)
    const rightIndex = normalizedConfigured.indexOf(right)
    const leftSort = leftIndex !== -1 ? leftIndex : fallbackIndex
    const rightSort = rightIndex !== -1 ? rightIndex : fallbackIndex

    if (leftSort !== rightSort) {
      return leftSort - rightSort
    }

    return baseOrder.indexOf(left) - baseOrder.indexOf(right)
  })
}

export function getHeaderModulesOrder(): AppModuleId[] {
  const baseOrder = getLegacyHeaderRegistrationOrder()
  const configured = parseHeaderModulesOrder(getRawSetting('CoreWebclient.HeaderModulesOrder'))

  if (configured.length === 0) {
    return baseOrder
  }

  return sortByHeaderModulesOrder(baseOrder, configured)
}

export function buildModuleHash(moduleId: AppModuleId): string {
  return `#${getAppModuleHashRoute(moduleId)}`
}
