import { format } from 'date-fns'

import { getBoolSetting } from '@/commons/utils/settings'

declare global {
  interface Window {
    auroraLogs?: unknown[]
  }
}

const MAX_AURORA_LOGS = 100

function isClientDebugEnabled(): boolean {
  return getBoolSetting('CoreWebclient.AllowClientDebug', false)
}

/**
 * Port of legacy CoreWebclient Logger.log.
 * When AllowClientDebug is on, rows are stored on `window.auroraLogs`.
 */
export function logDebug(...args: unknown[]): void {
  if (!isClientDebugEnabled()) {
    return
  }

  if (!Array.isArray(window.auroraLogs)) {
    window.auroraLogs = []
  }

  const row: unknown[] = [format(new Date(), 'dd.MM, HH:mm:ss'), ...args]

  if (window.auroraLogs.length > MAX_AURORA_LOGS) {
    window.auroraLogs.shift()
  }

  window.auroraLogs.push(row)
}

export function getAuroraLogs(): unknown[] {
  return Array.isArray(window.auroraLogs) ? window.auroraLogs : []
}
