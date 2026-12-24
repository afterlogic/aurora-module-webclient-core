<script setup lang="ts">
import { computed } from 'vue'

import AppTabsbar from './AppTabsbar.vue'
import AppTooltip from '@/commons/components/AppTooltip.vue'
import ModalPortal from '@/commons/components/modals/ModalPortal.vue'
import ReportPanel from '@/commons/components/ReportPanel.vue'
import { desktopModules } from '@/commons/desktopModules'
import { useAppHeaderStore } from '@/commons/store/appHeader.store'
import { useSettingsStore } from '@/commons/store'
import { isLoggedIn } from '@/commons/utils/auth'
import { isPublicMode } from '@/commons/utils/publicMode'

const layoutComponents = desktopModules.flatMap(({ layoutComponent }) => layoutComponent ?? [])

const props = withDefaults(
  defineProps<{
    screenClass?: string | string[]
    screenTestId?: string
  }>(),
  {
    screenClass: '',
  },
)

const headerStore = useAppHeaderStore()
const settingsStore = useSettingsStore()

const showHeader = computed(
  () =>
    headerStore.hasHeaderItems ||
    (settingsStore.showLogout && isLoggedIn() && !isPublicMode()),
)
</script>

<template>
  <ReportPanel />
  <AppTooltip />
  <div id="auroraContent">
    <div class="screens" :class="{ 'show-header': showHeader }">
      <AppTabsbar />
      <div class="screen" :class="screenClass" :data-test-id="screenTestId">
        <slot />
      </div>
    </div>
    <div class="popups">
      <ModalPortal />
    </div>
  </div>
  <div id="pSevenHidden"></div>
  <component :is="component" v-for="(component, index) in layoutComponents" :key="index" />
</template>
