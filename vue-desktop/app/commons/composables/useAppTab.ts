import { computed, effectScope, watch } from 'vue'

import { useAppHeaderStore, type AppHeaderItemState } from '@/commons/store/appHeader.store'
import { useSettingsStore } from '@/commons/store'
import { getHeaderModulesOrder } from '@/commons/utils/appModules'
import { createFavico, formatFaviconBadge } from '@/commons/utils/favico'
import { tabFocused } from '@/features/auto-refresh/utils/isTabFocused'

let appTabScope: ReturnType<typeof effectScope> | null = null
let restoreDocumentTitleDescriptor: (() => void) | null = null

function formatDocumentTitle(baseTitle: string, siteName: string): string {
  if (baseTitle === '') {
    return siteName
  }

  return siteName !== '' ? `${baseTitle} - ${siteName}` : baseTitle
}

let isApplyingDocumentTitle = false

function applyDocumentTitle(title: string): void {
  if (document.title === title) {
    return
  }

  isApplyingDocumentTitle = true

  try {
    // Legacy AppTab.setTitle forces a title mutation so inactive-tab UIs notice.
    document.title = '.'
    document.title = title
  } finally {
    isApplyingDocumentTitle = false
  }
}

/**
 * Legacy CAppTab.getInactiveTitle — walk allowChangeTitle tabs in header order.
 *
 * Important legacy quirk: the `else` branch clears `sTitle` even when the current
 * tab's unseenCount is 0. So mail=2 + later chat=0 yields "2 new", not mail's
 * inactive title.
 */
export function getInactiveTitleFromItems(
  items: Array<{
    allowChangeTitle: boolean
    unseenCount: number
    getInactiveTitle?: () => string
  }>,
): string {
  let totalCount = 0
  let inactiveTitle = ''

  for (const item of items) {
    if (!item.allowChangeTitle) {
      continue
    }

    totalCount += item.unseenCount

    if (item.unseenCount > 0 && totalCount === item.unseenCount && item.getInactiveTitle) {
      inactiveTitle = item.getInactiveTitle()
    } else {
      inactiveTitle = ''
    }
  }

  if (totalCount > 0 && inactiveTitle === '') {
    return `${totalCount} new`
  }

  return inactiveTitle
}

/** Legacy favico badge source — all allowChangeTitle modules, including hidden tabs. */
export function getFaviconUnseenCount(items: Iterable<AppHeaderItemState | undefined>): number {
  let total = 0

  for (const item of items) {
    if (item?.allowChangeTitle) {
      total += item.unseenCount
    }
  }

  return total
}

function stripSiteNameSuffix(title: string, siteName: string): string {
  if (siteName === '') {
    return title
  }

  const suffix = ` - ${siteName}`

  if (title.endsWith(suffix)) {
    return title.slice(0, -suffix.length)
  }

  return title
}

/**
 * `document.title = …` often replaces the `<title>` node, so a MutationObserver on
 * the original element misses later screen writes. Intercept the setter instead.
 */
function installDocumentTitleCapture(
  onScreenTitle: (title: string) => void,
): () => void {
  const descriptor =
    Object.getOwnPropertyDescriptor(Document.prototype, 'title') ??
    Object.getOwnPropertyDescriptor(HTMLDocument.prototype, 'title')

  if (!descriptor?.get || !descriptor?.set) {
    return () => undefined
  }

  Object.defineProperty(document, 'title', {
    configurable: true,
    enumerable: true,
    get() {
      return descriptor.get!.call(this)
    },
    set(value: string) {
      descriptor.set!.call(this, value)

      if (isApplyingDocumentTitle) {
        return
      }

      const nextTitle = String(value ?? '')

      // Legacy Screens.browserTitle() may be '' (e.g. RocketChat) — allow clearing.
      if (nextTitle === '.') {
        return
      }

      onScreenTitle(nextTitle)
    },
  })

  return () => {
    Object.defineProperty(document, 'title', descriptor)
  }
}

export function initAppTab(): void {
  if (appTabScope != null || typeof window === 'undefined') {
    return
  }

  appTabScope = effectScope()
  appTabScope.run(() => {
    const headerStore = useAppHeaderStore()
    const settingsStore = useSettingsStore()
    const favico = createFavico()

    const siteName = computed(() => settingsStore.getString('Core.SiteName', ''))

    // Base title written by screens (MailView etc.) before SiteName is appended —
    // mirrors Screens.browserTitle() in legacy.
    let screenBrowserTitle =
      document.title !== '' && document.title !== '.'
        ? stripSiteNameSuffix(document.title, siteName.value)
        : ''

    // Legacy AppTab walks ModulesManager.getModulesTabs(true) in HeaderModulesOrder
    // without filtering by visible().
    const titleItems = computed(() => {
      const result: AppHeaderItemState[] = []

      for (const moduleId of getHeaderModulesOrder()) {
        const item = headerStore.items[moduleId]

        if (item) {
          result.push(item)
        }
      }

      return result
    })

    const faviconCount = computed(() => getFaviconUnseenCount(titleItems.value))

    function updateFaviconBadge(): void {
      if (!favico) {
        return
      }

      favico.badge(formatFaviconBadge(faviconCount.value))
    }

    function resolveActiveTitle(): string {
      return formatDocumentTitle(screenBrowserTitle, siteName.value)
    }

    function captureScreenTitle(nextTitle: string): void {
      if (nextTitle === '') {
        screenBrowserTitle = ''
        updateBrowserTitle()
        return
      }

      const inactive = getInactiveTitleFromItems(titleItems.value)
      const inactiveFormatted =
        inactive !== '' ? formatDocumentTitle(inactive, siteName.value) : ''

      // Ignore inactive-title text if a screen somehow writes the same string.
      if (inactiveFormatted !== '' && nextTitle === inactiveFormatted) {
        return
      }

      screenBrowserTitle = stripSiteNameSuffix(nextTitle, siteName.value)
      updateBrowserTitle()
    }

    /**
     * Legacy CAppTab computed title:
     *   inactive + unread → inactiveTitle (+ SiteName)
     *   else → Screens.browserTitle() (+ SiteName)
     */
    function updateBrowserTitle(): void {
      if (!tabFocused.value) {
        const inactiveTitle = getInactiveTitleFromItems(titleItems.value)

        if (inactiveTitle !== '') {
          applyDocumentTitle(formatDocumentTitle(inactiveTitle, siteName.value))
          return
        }
      }

      applyDocumentTitle(resolveActiveTitle())
    }

    watch(tabFocused, () => {
      updateBrowserTitle()
    })

    watch(
      [
        faviconCount,
        () => titleItems.value.map((item) => item.unseenCount).join(','),
        () =>
          titleItems.value
            .map((item) => (item.getInactiveTitle ? item.getInactiveTitle() : ''))
            .join('|'),
        siteName,
      ],
      () => {
        updateFaviconBadge()
        updateBrowserTitle()
      },
      { immediate: true },
    )

    restoreDocumentTitleDescriptor = installDocumentTitleCapture(captureScreenTitle)
  })
}

export function disposeAppTabForTests(): void {
  restoreDocumentTitleDescriptor?.()
  restoreDocumentTitleDescriptor = null
  appTabScope?.stop()
  appTabScope = null
}
