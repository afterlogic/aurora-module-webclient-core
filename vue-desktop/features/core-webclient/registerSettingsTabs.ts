import { markRaw } from 'vue'

import { getBoolSetting } from '@/commons/utils/settings'

import { registerSettingsTab } from '@/features/settings/utils/settingsTabsRegistry'
import { registerSettingsTabSection } from '@/features/settings/utils/settingsTabSectionsRegistry'

import ChangePasswordSection from './components/settings/ChangePasswordSection.vue'
import CommonSettingsForm from './components/settings/CommonSettingsForm.vue'

export function registerCoreWebclientSettingsTabs(): void {
  if (!getBoolSetting('CoreWebclient.AllowChangeSettings', false)) {
    return
  }

  registerSettingsTab({
    name: 'common',
    titleKey: 'COREWEBCLIENT/LABEL_COMMON_SETTINGS_TABNAME',
    component: markRaw(CommonSettingsForm),
  })

  if (
    getBoolSetting('ChangePasswordWebclient.ShowSingleMailChangePasswordInCommonSettings', false)
  ) {
    registerSettingsTabSection('common', 'change-password', {
      component: markRaw(ChangePasswordSection),
    })
  }
}
