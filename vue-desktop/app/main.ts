import { VueQueryPlugin } from '@tanstack/vue-query'
import { createPinia, setActivePinia } from 'pinia'
import { createApp, type Component } from 'vue'
import type { Router } from 'vue-router'

import { initAjax } from '@/api/ajax'
import { queryClient } from '@/api-client'
import { setupQueryPersistence } from '@/query-persister'
import { createMainRouter, createNewTabRouter } from '@/commons/router'
import { useI18nStore, useSettingsStore } from '@/commons/store'
import { isLoggedIn } from '@/commons/utils/auth'
import { getStringSetting } from '@/commons/utils/settings'
import { loadBootstrapData } from '@/features/bootstrap/composables/useBootstrap'
import { applyApplicationData } from '@/features/bootstrap/utils/fetchApplicationData'
import { selectInitialMobileLayout } from '@/features/bootstrap/utils/selectInitialMobileLayout'
import { normalizeLegacyHashRoute } from '@/commons/utils/legacyHashRoute'
import {
  applyAppEntryDocumentClass,
  getAppEntry,
  initAppEntry,
  isNewTabAppEntry,
  isPublicAppEntry,
  type AppEntry,
} from '@/commons/utils/appEntry'
import { redirectPublicFilesListToLegacyIfNeeded } from '@/commons/utils/publicFilesListUrl'
import { registerLoginFormControls } from '@/features/login/registerLoginFormControls'
import { registerSignupFormControls } from '@/features/mail-signup/registerSignupFormControls'
import { redirectToCustomLoginIfConfigured } from '@/features/login/utils/customLoginRedirect'
import { redirectOAuthReturnToBackendIfNeeded } from '@/features/login/utils/oauthCallback'
import { redirectVerifySecurityKeyToBackendIfNeeded } from '@/features/security/utils/verifySecurityKeyRedirect'
import { fadeColorDirective } from '@/commons/directives/fadeColorDirective'
import { tooltipDirective } from '@/commons/directives/tooltipDirective'
import { registerContactsHeaderItem } from '@/features/contacts/registerHeader'
import { registerCalendarHeaderItem } from '@/features/calendar/registerHeader'
import { registerTasksHeaderItem } from '@/features/tasks/registerHeader'
import { registerCalendarPlugins } from '@/features/calendar/registerCalendarPlugins'
import { registerFilesHeaderItem } from '@/features/files/registerHeader'
import { registerFilesComposeIntegration } from '@/features/files/registerComposeFilesIntegration'
import { registerMailSaveAttachmentsIntegration } from '@/features/files/registerMailSaveAttachmentsIntegration'
import { isFilesFeatureAvailable } from '@/features/files/utils/isFilesFeatureAvailable'
import { registerSharedContacts } from '@/features/shared-contacts/registerSharedContacts'
import { registerMailHeaderItem } from '@/features/mail/registerHeader'
import { registerMessageViewerPlugins } from '@/features/mail/registerMessageViewerPlugins'
import { prefetchMailAccountsSubEntities } from '@/features/mail/utils/prefetchMailAccountsSubEntities'
import { registerMailDebugInfo } from '@/features/mail/utils/registerMailDebugInfo'
import { requestMessageNewTabData } from '@/features/mail/utils/messageNewTabData'
import { registerComposePlugins } from '@/features/mail-compose/registerComposePlugins'
import { registerFileViewExpandIntegrations } from '@/commons/utils/registerFileViewExpandIntegrations'
import { registerOpenPgpIntegrations } from '@/features/openpgp/registerOpenPgpIntegrations'
import { registerDownloadAllAsZipIntegration } from '@/features/mail-zip/registerDownloadAllAsZipIntegration'
import { registerMailWebclientComposeApi } from '@/features/mail-compose/utils/composePublicApi'
import { registerAutoRefresh } from '@/features/auto-refresh/registerAutoRefresh'
import { scheduleInitUserTimezone } from '@/features/core-webclient/utils/initUserTimezone'
import { initAppTabFeatures } from '@/commons/utils/initAppTabFeatures'
import { registerBeforeUnloadGuard } from '@/commons/utils/registerBeforeUnloadGuard'
import { registerContactsWebclientApi } from '@/features/contacts/utils/contactsPublicApi'
import { registerSettingsHeader } from '@/features/settings/registerSettingsHeader'
import { registerSettingsModule } from '@/features/settings/registerSettings'
import { registerAppNewItems } from '@/features/registerAppNewItems'
import { registerMailNotesIntegration } from '@/features/mail-notes/registerMailNotesIntegration'
import { registerMailNotesHeaderItem } from '@/features/mail-notes/registerHeader'
import { registerMailCustomLabels } from '@/features/mail-custom-labels/registerMailCustomLabels'
import { registerRocketChatModule } from '@/features/rocketchat/registerRocketChat'
import { isAppModuleConfigured } from '@/commons/utils/appModules'
import App from './App.vue'
import PublicApp from './PublicApp.vue'
import NewTabApp from './NewTabApp.vue'

import '@/assets/styles/main.less'

const BOOTSTRAP_SPLASH_HOLD_MS = 300
const BOOTSTRAP_SPLASH_FADE_MS = 200
const BOOTSTRAP_SPLASH_TOTAL_MS = BOOTSTRAP_SPLASH_HOLD_MS + BOOTSTRAP_SPLASH_FADE_MS

function dismissBootstrapSplash(): void {
  document.body.classList.remove('animate-loading')
}

function getAppRoot(): HTMLElement | null {
  return document.querySelector('.auroraMain')
}

function cleanupAppReveal(): void {
  const appEl = getAppRoot()
  appEl?.classList.remove('app-reveal')
  appEl?.style.removeProperty('--app-reveal-delay')
}

function revealApp(): void {
  const appEl = getAppRoot()
  if (!appEl) {
    return
  }

  const elapsed = performance.now()
  const remainingHold = Math.max(0, BOOTSTRAP_SPLASH_HOLD_MS - elapsed)

  appEl.classList.add('app-reveal')
  appEl.style.setProperty('--app-reveal-delay', `${remainingHold}ms`)
}

function scheduleBootstrapSplashDismiss(): void {
  const elapsed = performance.now()
  const remainingHold = Math.max(0, BOOTSTRAP_SPLASH_HOLD_MS - elapsed)
  const revealEnd = elapsed + remainingHold + BOOTSTRAP_SPLASH_FADE_MS

  if (elapsed >= BOOTSTRAP_SPLASH_TOTAL_MS) {
    dismissBootstrapSplash()
  } else {
    window.setTimeout(dismissBootstrapSplash, BOOTSTRAP_SPLASH_TOTAL_MS - elapsed)
  }

  if (elapsed >= revealEnd) {
    cleanupAppReveal()
  } else {
    window.setTimeout(cleanupAppReveal, revealEnd - elapsed)
  }
}

function resolveRootComponent(entry: AppEntry): Component {
  if (isPublicAppEntry(entry)) {
    return PublicApp
  }

  if (isNewTabAppEntry(entry)) {
    return NewTabApp
  }

  return App
}

function resolveRouter(entry: AppEntry): Router {
  if (isNewTabAppEntry(entry)) {
    return createNewTabRouter()
  }

  return createMainRouter(isLoggedIn())
}

function registerMainModules(router: Router): void {
  if (isAppModuleConfigured('mail')) {
    registerMailHeaderItem()
    registerMailDebugInfo()
    registerMailWebclientComposeApi(router)
  }
  registerContactsHeaderItem()
  registerCalendarHeaderItem()
  registerTasksHeaderItem()
  registerCalendarPlugins()
  if (isFilesFeatureAvailable()) {
    registerFilesHeaderItem()
    registerFilesComposeIntegration()
    registerMailSaveAttachmentsIntegration()
  }
  registerSharedContacts()
  registerComposePlugins()
  registerMessageViewerPlugins()
  registerMailCustomLabels()
  registerMailNotesIntegration()
  registerMailNotesHeaderItem()
  registerRocketChatModule()
  registerFileViewExpandIntegrations()
  registerOpenPgpIntegrations()
  registerDownloadAllAsZipIntegration()
  registerAutoRefresh()
  registerSettingsModule()
  registerSettingsHeader()
  registerContactsWebclientApi(router)
  registerAppNewItems(router)
}

async function start(): Promise<void> {
  if (redirectPublicFilesListToLegacyIfNeeded()) {
    return
  }

  const entry = initAppEntry()

  if (redirectOAuthReturnToBackendIfNeeded()) {
    return
  }

  if (redirectVerifySecurityKeyToBackendIfNeeded()) {
    return
  }

  const messageNewTabData = isNewTabAppEntry(entry) ? await requestMessageNewTabData() : null

  if (messageNewTabData) {
    applyApplicationData(messageNewTabData.bootstrap)
    for (const { key, data, updatedAt } of messageNewTabData.queries) {
      queryClient.setQueryData(key, data, { updatedAt })
    }
  } else {
    await loadBootstrapData()

    if (await selectInitialMobileLayout()) {
      return
    }
  }

  applyAppEntryDocumentClass(entry)

  if (!isPublicAppEntry(entry)) {
    normalizeLegacyHashRoute()
  }

  if (entry.kind === 'main' && redirectToCustomLoginIfConfigured()) {
    return
  }

  const pinia = createPinia()
  setActivePinia(pinia)

  useI18nStore().setLanguage(getStringSetting('Core.Language', 'English'))

  registerLoginFormControls()
  registerSignupFormControls()

  initAjax(() => useSettingsStore().tenantName)

  // Keep data received from the opener in this tab's memory.
  if (!messageNewTabData) {
    await setupQueryPersistence(queryClient)
  }

  if (isPublicAppEntry(entry)) {
    const app = createApp(PublicApp)

    app.use(pinia)
    app.use(VueQueryPlugin, { queryClient })
    app.directive('tooltip', tooltipDirective)
    app.directive('fade-color', fadeColorDirective)
    app.mount('.auroraMain')

    revealApp()
    scheduleBootstrapSplashDismiss()
    return
  }

  const router = resolveRouter(entry)

  if (isLoggedIn() && (entry.kind === 'main' || isNewTabAppEntry(entry))) {
    if (entry.kind === 'main') {
      registerMainModules(router)
      if (isAppModuleConfigured('mail')) {
        void prefetchMailAccountsSubEntities()
      }
    } else {
      // Message new-tab still shows attachments; expand plugins must register there too.
      registerMessageViewerPlugins()
      registerFileViewExpandIntegrations()
      registerDownloadAllAsZipIntegration()
    }
  }

  const app = createApp(resolveRootComponent(entry))

  app.use(pinia)
  app.use(router)
  app.use(VueQueryPlugin, { queryClient })
  app.directive('tooltip', tooltipDirective)
  app.directive('fade-color', fadeColorDirective)

  await router.isReady()
  app.mount('.auroraMain')

  registerBeforeUnloadGuard()

  if (entry.kind === 'main' && isLoggedIn()) {
    initAppTabFeatures()
    scheduleInitUserTimezone()
  }

  revealApp()
  scheduleBootstrapSplashDismiss()
}

start().catch((error: unknown) => {
  dismissBootstrapSplash()
  cleanupAppReveal()
  console.error('Application failed to start:', error)
})
