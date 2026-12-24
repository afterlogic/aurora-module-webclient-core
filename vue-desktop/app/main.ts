import { VueQueryPlugin } from '@tanstack/vue-query'
import { createPinia, setActivePinia } from 'pinia'
import { createApp, type Component } from 'vue'
import type { Router } from 'vue-router'

import { initAjax } from '@/api/ajax'
import { queryClient } from '@/api-client'
import { setupQueryPersistence } from '@/query-persister'
import { desktopModules } from '@/commons/desktopModules'
import { createMainRouter, createNewTabRouter } from '@/commons/router'
import { useI18nStore, useSettingsStore } from '@/commons/store'
import { isLoggedIn } from '@/commons/utils/auth'
import { getStringSetting } from '@/commons/utils/settings'
import { loadBootstrapData } from '@/features/bootstrap/composables/useBootstrap'
import { selectInitialMobileLayout } from '@/features/bootstrap/utils/selectInitialMobileLayout'
import { normalizeLegacyHashRoute } from '@/commons/utils/legacyHashRoute'
import {
  applyAppEntryDocumentClass,
  initAppEntry,
  isNewTabAppEntry,
  isPublicAppEntry,
  type AppEntry,
} from '@/commons/utils/appEntry'
import { redirectPublicFilesListToLegacyIfNeeded } from '@/commons/utils/publicFilesListUrl'
import { fadeColorDirective } from '@/commons/directives/fadeColorDirective'
import { tooltipDirective } from '@/commons/directives/tooltipDirective'
import { scheduleInitUserTimezone } from '@/features/core-webclient/utils/initUserTimezone'
import { initAppTabFeatures } from '@/commons/utils/initAppTabFeatures'
import { registerBeforeUnloadGuard } from '@/commons/utils/registerBeforeUnloadGuard'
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

async function start(): Promise<void> {
  if (redirectPublicFilesListToLegacyIfNeeded()) {
    return
  }

  const entry = initAppEntry()

  if (desktopModules.some((module) => module.redirectBeforeBootstrap?.())) {
    return
  }

  let restoredNewTabData = false
  if (isNewTabAppEntry(entry)) {
    for (const module of desktopModules) {
      if (await module.loadNewTabData?.()) {
        restoredNewTabData = true
        break
      }
    }
  }

  if (!restoredNewTabData) {
    await loadBootstrapData()

    if (await selectInitialMobileLayout()) {
      return
    }
  }

  applyAppEntryDocumentClass(entry)

  if (!isPublicAppEntry(entry)) {
    normalizeLegacyHashRoute()
  }

  if (entry.kind === 'main' && desktopModules.some((module) => module.redirectAfterBootstrap?.())) {
    return
  }

  const pinia = createPinia()
  setActivePinia(pinia)

  useI18nStore().setLanguage(getStringSetting('Core.Language', 'English'))

  for (const module of desktopModules) {
    module.registerFormControls?.()
  }

  initAjax(() => useSettingsStore().tenantName)

  // Keep data received from the opener in this tab's memory.
  if (!restoredNewTabData) {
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

  if (isLoggedIn()) {
    if (entry.kind === 'main') {
      for (const module of desktopModules) {
        module.registerMain?.(router)
      }
      for (const module of desktopModules) {
        module.registerNewItems?.(router)
      }
    } else if (isNewTabAppEntry(entry)) {
      for (const module of desktopModules) {
        module.registerNewTab?.(router)
      }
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
