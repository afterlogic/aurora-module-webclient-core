import { getAjax } from '@/api/ajax'
import { queryClient } from '@/api-client'
import { useI18nStore } from '@/commons/store'
import { notifyCoreBootstrapSettingsChanged } from '@/features/core-webclient/utils/updateCoreBootstrapSettings'

import { setBootstrapLanguageCookies } from './bootstrapLanguage'
import { fetchAndApplyApplicationData } from './fetchApplicationData'
import { refreshLocalizedUi } from './refreshLocalizedUi'

export async function reloadApplicationLocale(language: string, signal?: AbortSignal): Promise<void> {
  if (language === '') {
    return
  }

  setBootstrapLanguageCookies(language)

  const applied = await fetchAndApplyApplicationData({
    client: getAjax(),
    language,
    signal,
  })

  notifyCoreBootstrapSettingsChanged()
  useI18nStore().applyLocale(applied.language !== '' ? applied.language : language)
  refreshLocalizedUi()

  await queryClient.invalidateQueries()
}
