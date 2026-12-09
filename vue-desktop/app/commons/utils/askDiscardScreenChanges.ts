import { useModal } from '@/commons/composables/useModal'
import { t } from '@/commons/i18n/i18n'
import {
  discardScreenUnsavedChanges,
  screenHasUnsavedChanges,
} from '@/commons/utils/unsavedChangesRegistry'

/**
 * Asks to discard unsaved screen changes (not popups).
 * Matches legacy `App.askDiscardChanges` used by `Routing.parseRouting`.
 *
 * @returns `true` if navigation may continue (no changes, or user discarded them).
 */
export async function askDiscardScreenChanges(): Promise<boolean> {
  if (!screenHasUnsavedChanges()) {
    return true
  }

  const modal = useModal()

  try {
    await modal.confirm({
      message: t('COREWEBCLIENT/CONFIRM_DISCARD_CHANGES'),
    })
  } catch {
    return false
  }

  discardScreenUnsavedChanges()
  return true
}
