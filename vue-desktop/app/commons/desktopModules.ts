import type { Component } from 'vue'
import type { RouteRecordRaw, Router } from 'vue-router'

import type { FilesMailIntegration } from '@/commons/types/filesMailIntegration'
import type { AppEntry } from '@/commons/utils/appEntry'

export interface DesktopModule {
  routes?: () => RouteRecordRaw[]
  newTabRoutes?: () => RouteRecordRaw[]
  registerRouteGuards?: (router: Router) => void
  redirectBeforeBootstrap?: () => boolean
  redirectAfterBootstrap?: () => boolean
  loadNewTabData?: () => Promise<boolean>
  registerFormControls?: () => void
  registerMain?: (router: Router) => void
  registerNewTab?: (router: Router) => void
  registerNewItems?: (router: Router) => void
  queryResponseIsStale?: (module: string, method: string) => (() => boolean) | undefined
  openDebugReport?: () => Promise<void>
  filesMailIntegration?: FilesMailIntegration
  settingsTabs?: { order: number; register: () => void }
  onSettingsMounted?: () => void
  setupHeader?: () => void
  appComponent?: Component
  layoutComponent?: Component
  publicViews?: Partial<Record<AppEntry['kind'], Component>>
  disposeAppTabForTests?: () => void
}

export const desktopModules = Object.values(
  import.meta.glob<DesktopModule>('../modules/*.ts', { eager: true, import: 'default' }),
)
