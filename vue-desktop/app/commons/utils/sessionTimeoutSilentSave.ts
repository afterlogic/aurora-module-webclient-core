type SilentSaveCallback = () => void | Promise<void>

const silentSaveCallbacks = new Set<SilentSaveCallback>()

export function registerSessionTimeoutSilentSave(callback: SilentSaveCallback): () => void {
  silentSaveCallbacks.add(callback)

  return () => {
    silentSaveCallbacks.delete(callback)
  }
}

export async function runSessionTimeoutSilentSaves(): Promise<void> {
  for (const callback of silentSaveCallbacks) {
    await callback()
  }
}
