export interface UnsavedChangesSource {
  hasUnsavedChanges: () => boolean
  discardChanges?: () => void
  /** Reveal a minimized popup when it blocks logout/navigation. */
  reveal?: () => void
}

let screenSource: UnsavedChangesSource | null = null
const popupSources = new Map<string, UnsavedChangesSource>()

export function setScreenUnsavedChangesSource(source: UnsavedChangesSource | null): void {
  screenSource = source
}

export function registerPopupUnsavedChangesSource(
  id: string,
  source: UnsavedChangesSource,
): () => void {
  popupSources.set(id, source)

  return () => {
    if (popupSources.get(id) === source) {
      popupSources.delete(id)
    }
  }
}

/** Matches legacy `Screens.hasUnsavedChanges()` (screen only, not popups). */
export function screenHasUnsavedChanges(): boolean {
  return screenSource?.hasUnsavedChanges() ?? false
}

function popupsHaveUnsavedChanges(): boolean {
  let found = false

  for (const source of popupSources.values()) {
    if (!source.hasUnsavedChanges()) {
      continue
    }

    found = true
    source.reveal?.()
  }

  return found
}

export function appHasUnsavedChanges(): boolean {
  const hasPopupChanges = popupsHaveUnsavedChanges()
  const hasScreenChanges = screenHasUnsavedChanges()

  return hasScreenChanges || hasPopupChanges
}

export function discardScreenUnsavedChanges(): void {
  screenSource?.discardChanges?.()
}
