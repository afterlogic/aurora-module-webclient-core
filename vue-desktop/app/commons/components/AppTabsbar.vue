<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { openDebugReport } from '@/commons/composables/useDebugReport'
import { logout } from '@/commons/composables/useLogout'
import { t } from '@/commons/i18n/i18n'
import { useAppHeaderStore } from '@/commons/store/appHeader.store'
import { useSettingsStore } from '@/commons/store'
import { isAppModuleConfigured } from '@/commons/utils/appModules'
import { isLoggedIn } from '@/commons/utils/auth'
import { isPublicMode } from '@/commons/utils/publicMode'
import { useMailHeaderRegistration } from '@/features/mail/composables/useMailHeaderRegistration'

import AppHeaderItem from './app-header/AppHeaderItem.vue'

if (isAppModuleConfigured('mail')) {
  useMailHeaderRegistration()
}

const router = useRouter()
const headerStore = useAppHeaderStore()
const settingsStore = useSettingsStore()

const showLogout = computed(
  () => settingsStore.showLogout && isLoggedIn() && !isPublicMode(),
)

const showHeaderBar = computed(
  () =>
    headerStore.hasHeaderItems ||
    settingsHeaderItem.value != null ||
    showLogout.value ||
    settingsStore.showDebug,
)

const settingsHeaderItem = computed(() => {
  const item = headerStore.items.settings

  return item?.visible ? item : null
})

/** Legacy: logo is `<a href="#">`; empty hash opens the default screen. */
function onLogoClick(): void {
  void router.push('/')
}

async function onLogoutClick(): Promise<void> {
  await logout()
}

async function onDebugClick(): Promise<void> {
  await openDebugReport()
}

function onMobileClick(): void {
  // Placeholder for legacy mobile switcher.
}
</script>

<template>
  <template v-if="showHeaderBar">
    <iframe
      v-if="settingsStore.showTopIframe"
      :src="settingsStore.topIframeUrl"
      :height="settingsStore.topIframeHeightPx"
      style="border: none"
    ></iframe>
    <div class="tabsbar" data-test-id="header-tabs">
      <div class="content">
        <a
          v-if="settingsStore.logoUrl === ''"
          href="#"
          class="item logo"
          @click.prevent="onLogoClick"
        ></a>
        <a
          v-else
          href="#"
          class="item specified-logo"
          @click.prevent="onLogoClick"
        >
          <img class="img_logo" :src="settingsStore.logoUrl" alt="" />
        </a>

        <AppHeaderItem
          v-for="item in headerStore.sortedItems"
          :key="item.itemKey"
          :item="item"
        />

        <div class="spacer"></div>

        <AppHeaderItem
          v-if="settingsHeaderItem"
          :key="settingsHeaderItem.moduleId"
          :item="settingsHeaderItem"
        />

        <span
          v-if="settingsStore.showMobileSwitcher"
          class="item mobile"
          @click="onMobileClick"
        >
          <span class="link">
            <span>{{ t('COREWEBCLIENT/ACTION_SHOW_MOBILE_VERSION') }}</span>
          </span>
        </span>

        <span
          v-if="settingsStore.showDebug"
          class="item mobile"
          @click="onDebugClick"
        >
          <span class="link">Debug</span>
        </span>

        <span v-if="showLogout" class="item logout">
          <span class="link" data-test-id="settings-logout" @click="onLogoutClick">
            <span class="icon"></span>
            <span class="text">{{ t('COREWEBCLIENT/ACTION_LOGOUT') }}</span>
          </span>
        </span>
      </div>
    </div>
  </template>
</template>
