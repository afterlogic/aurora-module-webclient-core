import { createRouter, createWebHashHistory, type Router, type RouteRecordRaw } from 'vue-router'

import { desktopModules } from '@/commons/desktopModules'
import { registerUnsavedChangesLeaveGuard } from '@/commons/router/registerUnsavedChangesLeaveGuard'
import {
  getDefaultAnonymScreenPath,
  getDefaultUserScreenPath,
  getLoginPath,
  isPublicAnonymousRoute,
} from '@/commons/utils/loginHashRoutes'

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

function registerModuleRouteGuards(router: Router): void {
  for (const module of desktopModules) {
    module.registerRouteGuards?.(router)
  }
}

export function createMainRouter(isAuthenticated: boolean): Router {
  const router = createHashRouter([
    ...desktopModules.flatMap((module) => module.routes?.() ?? []),
    {
      path: '/',
      redirect: isAuthenticated ? getDefaultUserScreenPath() : getDefaultAnonymScreenPath(),
    },
  ])

  if (isAuthenticated) {
    registerUnsavedChangesLeaveGuard(router)
    registerModuleRouteGuards(router)
  } else {
    registerAnonymousAuthGuard(router)
  }

  return router
}

export function createNewTabRouter(): Router {
  const router = createHashRouter([
    ...desktopModules.flatMap((module) => module.newTabRoutes?.() ?? []),
    {
      path: '/',
      redirect: getDefaultUserScreenPath(),
    },
  ])
  registerModuleRouteGuards(router)
  return router
}

/** @deprecated Prefer createMainRouter / createNewTabRouter. */
export function createAppRouter(isAuthenticated: boolean): Router {
  return createMainRouter(isAuthenticated)
}
