import { createRouter, createWebHashHistory, type Router, type RouteRecordRaw } from 'vue-router'

import {
  getDefaultAnonymScreenPath,
  getDefaultUserScreenPath,
  getLoginPath,
  isPublicAnonymousRoute,
} from '@/features/login/utils/hashModuleNames'
import { createLoginRoutes } from '@/features/login/router'
import { createSignupRoutes } from '@/features/mail-signup/router'
import { createContactsRoutes } from '@/features/contacts/router'
import { createCalendarRoutes } from '@/features/calendar/router'
import { createTasksRoutes } from '@/features/tasks/router'
import { createFilesRoutes } from '@/features/files/router'
import { createMailComposeRoutes } from '@/features/mail-compose/router'
import { createMailRoutes } from '@/features/mail/router'
import { createSettingsRoutes } from '@/features/settings/router'
import { createChatRoutes } from '@/features/rocketchat/router'
import { registerComposeLeaveGuard } from '@/features/mail-compose/utils/registerComposeLeaveGuard'
import { registerUnsavedChangesLeaveGuard } from '@/commons/router/registerUnsavedChangesLeaveGuard'
import { isTasksFeatureAvailable } from '@/features/tasks/utils/isTasksFeatureAvailable'

function createAuthenticatedRoutes(): RouteRecordRaw[] {
  return [
    ...createLoginRoutes(),
    ...createSignupRoutes(),
    {
      path: '/',
      redirect: getDefaultUserScreenPath(),
    },
    ...createMailComposeRoutes(),
    ...createMailRoutes(),
    ...createContactsRoutes(),
    ...createCalendarRoutes(),
    ...(isTasksFeatureAvailable() ? createTasksRoutes() : []),
    ...createFilesRoutes(),
    ...createChatRoutes(),
    ...createSettingsRoutes(),
  ]
}

function createStandardAnonymousRoutes(): RouteRecordRaw[] {
  return [
    ...createLoginRoutes(),
    ...createSignupRoutes(),
    ...createMailComposeRoutes(),
    ...createMailRoutes(),
    ...createContactsRoutes(),
    ...createCalendarRoutes(),
    ...(isTasksFeatureAvailable() ? createTasksRoutes() : []),
    ...createFilesRoutes(),
    ...createChatRoutes(),
    ...createSettingsRoutes(),
    {
      path: '/',
      redirect: getDefaultAnonymScreenPath(),
    },
  ]
}

function createNewTabRoutes(): RouteRecordRaw[] {
  return [
    {
      path: '/',
      redirect: getDefaultUserScreenPath(),
    },
    ...createMailComposeRoutes(),
    ...createMailRoutes(),
  ]
}

function registerAnonymousAuthGuard(router: Router): void {
  router.beforeEach((to) => {
    if (isPublicAnonymousRoute(to.path)) {
      return true
    }

    return getLoginPath()
  })
}

function createHashRouter(routes: RouteRecordRaw[]): Router {
  return createRouter({
    history: createWebHashHistory(),
    routes,
  })
}

export function createMainRouter(isAuthenticated: boolean): Router {
  const routes = isAuthenticated ? createAuthenticatedRoutes() : createStandardAnonymousRoutes()
  const router = createHashRouter(routes)

  if (!isAuthenticated) {
    registerAnonymousAuthGuard(router)
  }

  if (isAuthenticated) {
    registerUnsavedChangesLeaveGuard(router)
    registerComposeLeaveGuard(router)
  }

  return router
}

export function createNewTabRouter(): Router {
  const router = createHashRouter(createNewTabRoutes())
  registerComposeLeaveGuard(router)
  return router
}

/** @deprecated Prefer createMainRouter / createNewTabRouter. */
export function createAppRouter(isAuthenticated: boolean): Router {
  return createMainRouter(isAuthenticated)
}
