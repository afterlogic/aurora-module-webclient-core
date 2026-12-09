import type { Router } from 'vue-router'

import { askDiscardScreenChanges } from '@/commons/utils/askDiscardScreenChanges'

/**
 * Global leave-module guard: confirm discard of unsaved screen changes, and on
 * decline restore the previous hash (legacy `Routing.parseRouting` +
 * `historyBackWithoutParsing`).
 *
 * Logout keeps its own confirm via `useLogout` / `appHasUnsavedChanges` (includes popups).
 */
export function registerUnsavedChangesLeaveGuard(router: Router): void {
  router.beforeEach(async (to, from) => {
    if (from.matched.length === 0) {
      return true
    }

    if (to.fullPath === from.fullPath) {
      return true
    }

    if (await askDiscardScreenChanges()) {
      return true
    }

    // Explicit path restore: returning `false` alone can leave the browser hash
    // on the aborted destination under hash history + `<a href="#...">` clicks.
    return from.fullPath
  })
}
