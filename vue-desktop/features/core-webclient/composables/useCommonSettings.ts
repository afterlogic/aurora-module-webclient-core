import { computed } from 'vue'

import { getAppDataRevision } from '@/commons/utils/appDataRevision'

import { parseCommonSettingsFromBootstrap } from '../utils/parseCommonSettings'
import { getCoreBootstrapSettingsRevision } from '../utils/updateCoreBootstrapSettings'

/**
 * Legacy loads common settings once from bootstrap appData only.
 */
export function useCommonSettings() {
  const settingsRevision = getCoreBootstrapSettingsRevision()
  const appDataRevision = getAppDataRevision()

  const settings = computed(() => {
    settingsRevision.value
    appDataRevision.value
    return parseCommonSettingsFromBootstrap()
  })

  return {
    settings,
  }
}
