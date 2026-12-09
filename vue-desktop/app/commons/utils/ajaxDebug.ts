import { format } from 'date-fns'

import { subscribeGetDebugInfo } from '@/commons/utils/debugInfo'
import { logDebug } from '@/commons/utils/logger'
import { getBoolSetting } from '@/commons/utils/settings'

interface TrackedAjaxRequest {
  id: number
  time: Date
  module: string
  method: string
  parameters: unknown
  statusText: string
  responseText: string
  done: boolean
}

let nextRequestId = 1
const requests = new Map<number, TrackedAjaxRequest>()
let registered = false

function isClientDebugEnabled(): boolean {
  return getBoolSetting('CoreWebclient.AllowClientDebug', false)
}

function getRequestDataString(req: TrackedAjaxRequest): string {
  const requestJson = JSON.stringify({
    Module: req.module,
    Method: req.method,
    Parameters: req.parameters,
  }).slice(0, 300)

  return (
    `start time:${format(req.time, 'dd.MM, HH:mm:ss')}<br />` +
    `${requestJson}<br />` +
    `readyState:${req.done ? 4 : 1}` +
    (req.statusText !== '' ? `:${req.statusText}` : '') +
    `<br />` +
    (req.responseText !== '' ? `:${req.responseText.slice(0, 300)}<br />` : '')
  )
}

/**
 * Registers Ajax contribution to Debug report
 * (legacy `CoreWebclient::GetDebugInfo` in Ajax.js).
 */
export function registerAjaxDebugInfo(): void {
  if (registered) {
    return
  }

  registered = true

  subscribeGetDebugInfo((params) => {
    if (!isClientDebugEnabled()) {
      return
    }

    const aInfo: string[] = []
    const openRequests = [...requests.values()].filter((req) => !req.done)

    if (openRequests.length > 0) {
      aInfo.push('<b>Current requests:</b>')
      for (const req of openRequests) {
        aInfo.push(getRequestDataString(req))
      }
    }

    if (aInfo.length > 0) {
      params.Info.push(aInfo.join('<br />'))
    }
  })
}

export function beginAjaxDebugRequest(
  module: string,
  method: string,
  parameters: unknown,
): number | null {
  if (!isClientDebugEnabled()) {
    return null
  }

  const id = nextRequestId++
  requests.set(id, {
    id,
    time: new Date(),
    module,
    method,
    parameters: parameters ?? {},
    statusText: '',
    responseText: '',
    done: false,
  })

  return id
}

export function endAjaxDebugRequest(
  id: number | null,
  options: {
    statusText?: string
    responseText?: string
    failed?: boolean
  } = {},
): void {
  if (id == null) {
    return
  }

  const req = requests.get(id)

  if (!req) {
    return
  }

  req.done = true
  req.statusText = options.statusText ?? ''
  req.responseText = options.responseText ?? ''

  if (isClientDebugEnabled()) {
    if (options.failed) {
      logDebug('DataTransferFailed', getRequestDataString(req))
    } else {
      logDebug('remove complete request', getRequestDataString(req))
    }
  }

  requests.delete(id)
}
