import { appHasUnsavedChanges } from '@/commons/utils/unsavedChangesRegistry'

let removeBeforeUnloadGuard: (() => void) | null = null

/**
 * Browser tab close / refresh guard when screens or popups have unsaved changes.
 * Matches legacy `CApp` `window.onbeforeunload` (`Screens` + `Popups`).
 */
export function registerBeforeUnloadGuard(): void {
  if (removeBeforeUnloadGuard != null || typeof window === 'undefined') {
    return
  }

  const handler = (event: BeforeUnloadEvent): void => {
    if (!appHasUnsavedChanges()) {
      return
    }

    event.preventDefault()
    event.returnValue = ''
  }

  window.addEventListener('beforeunload', handler)
  removeBeforeUnloadGuard = () => {
    window.removeEventListener('beforeunload', handler)
    removeBeforeUnloadGuard = null
  }
}

export function disposeBeforeUnloadGuardForTests(): void {
  removeBeforeUnloadGuard?.()
}
