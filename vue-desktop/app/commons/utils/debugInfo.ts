/**
 * Port of legacy `CoreWebclient::GetDebugInfo` event collection.
 * Modules register listeners; the Debug header button broadcasts and aggregates.
 */

export interface GetDebugInfoParams {
  Info: string[]
}

type GetDebugInfoListener = (params: GetDebugInfoParams) => void

const listeners = new Set<GetDebugInfoListener>()

export function subscribeGetDebugInfo(listener: GetDebugInfoListener): () => void {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export function broadcastGetDebugInfo(params: GetDebugInfoParams): void {
  for (const listener of listeners) {
    listener(params)
  }
}

export function collectDebugInfo(): string[] {
  const params: GetDebugInfoParams = { Info: [] }

  broadcastGetDebugInfo(params)

  return params.Info
}
