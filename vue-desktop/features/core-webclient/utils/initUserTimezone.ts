import { useModal } from '@/commons/composables/useModal'
import { hideReport, showError } from '@/commons/composables/useReportPanel'
import { t } from '@/commons/i18n/i18n'
import { ModalDismissedError } from '@/commons/store/modal.types'
import { isLoggedIn } from '@/commons/utils/auth'
import { getNumberSetting, getRawSetting, getStringSetting } from '@/commons/utils/settings'
import { localStorage, patchAppDataSection } from '@/commons/utils/storages/storages'

import TimezoneConfirmPopup from '../components/modals/TimezoneConfirmPopup.vue'
import { updateUserTimezone } from '../queries/updateUserTimezone.mutation'

/** Legacy CoreWebclient Storage key (`aurora_core_browser-timezone`). */
export const BROWSER_TIMEZONE_STORAGE_KEY = 'aurora_core_browser-timezone'

const USER_ROLE = {
  TenantAdmin: 1,
  NormalUser: 2,
  Anonymous: 4,
} as const

function isUserNormalOrTenant(): boolean {
  const role = getNumberSetting('User.Role', USER_ROLE.Anonymous)
  const roles = getRawSetting('Core.EUserRole') as Record<string, unknown> | null

  const normalUser = typeof roles?.NormalUser === 'number' ? roles.NormalUser : USER_ROLE.NormalUser
  const tenantAdmin =
    typeof roles?.TenantAdmin === 'number' ? roles.TenantAdmin : USER_ROLE.TenantAdmin

  return role === normalUser || role === tenantAdmin
}

export function guessBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || ''
  } catch {
    return ''
  }
}

function formatClockInTimezone(timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone,
    }).format(new Date())
  } catch {
    return ''
  }
}

function readStoredBrowserTimezone(): string {
  const raw = localStorage.getItem(BROWSER_TIMEZONE_STORAGE_KEY)

  if (!raw) {
    return ''
  }

  try {
    const parsed = JSON.parse(raw) as unknown

    return typeof parsed === 'string' ? parsed : ''
  } catch {
    return ''
  }
}

function writeStoredBrowserTimezone(timezone: string): void {
  localStorage.setItem(BROWSER_TIMEZONE_STORAGE_KEY, JSON.stringify(timezone))
}

function removeStoredBrowserTimezone(): void {
  localStorage.removeItem(BROWSER_TIMEZONE_STORAGE_KEY)
}

function setCoreTimezone(timezone: string): void {
  patchAppDataSection('Core', { Timezone: timezone })
}

async function applyBrowserTimezone(browserTimezone: string): Promise<void> {
  removeStoredBrowserTimezone()

  try {
    const ok = await updateUserTimezone(browserTimezone)

    hideReport()

    if (ok) {
      writeStoredBrowserTimezone(browserTimezone)
      // Triggers calendar UserSettings.timezone.subscribe parity via Core.Timezone watch.
      setCoreTimezone(browserTimezone)
    } else {
      showError(t('COREWEBCLIENT/ERROR_TIMEZONE_CHANGES'))
    }
  } catch {
    hideReport()
    showError(t('COREWEBCLIENT/ERROR_TIMEZONE_CHANGES'))
  }
}

function buildTimezoneConfirmCopy(
  oldTime: string,
  newTime: string,
): {
  message: string
  switchLabel: string
} {
  const html = t('COREWEBCLIENT/CONFIRM_TIMEZONE_CHANGES', {
    OLDTIME: oldTime,
    NEWTIME: newTime,
  })
  const switchLabel =
    html
      .match(/<a\b[^>]*>([\s\S]*?)<\/a>/i)?.[1]
      ?.replace(/<[^>]+>/g, '')
      .trim() || t('COREWEBCLIENT/ACTION_OK')

  return {
    // Keep the legacy sentence, including the instruction that closing keeps the saved zone.
    message: html.replace(/<a\b[^>]*>([\s\S]*?)<\/a>/gi, '$1'),
    switchLabel,
  }
}

type TimezoneChoice = 'switch' | 'keep'

/**
 * Mismatch cannot be skipped: no close control, backdrop, or Escape.
 * Switch applies the browser zone; Cancel keeps the saved account zone.
 */
async function askTimezoneChoice(
  serverTimezone: string,
  browserTimezone: string,
): Promise<TimezoneChoice | null> {
  const oldTime = `${formatClockInTimezone(serverTimezone)} (${serverTimezone})`
  const newTime = `${formatClockInTimezone(browserTimezone)} (${browserTimezone})`
  const copy = buildTimezoneConfirmCopy(oldTime, newTime)
  const { promise } = useModal().openModal<TimezoneChoice>(
    TimezoneConfirmPopup,
    {
      message: copy.message,
      switchLabel: copy.switchLabel,
    },
    {
      rootClass: 'confirm popup',
      rootTestId: 'timezone-confirm-dialog',
      closeOnBackdropClick: false,
      closeOnEscape: false,
      showClose: false,
    },
  )

  if (!promise) {
    return null
  }

  try {
    return (await promise) ?? null
  } catch (error) {
    if (error instanceof ModalDismissedError) {
      return null
    }

    throw error
  }
}

/**
 * Legacy CoreWebclient Settings.initTimezone — detect browser TZ mismatch.
 * The legacy report can be closed without a choice; that leaves calendar saves
 * on the browser offset while the account zone stays unchanged. Require a choice.
 */
export async function initUserTimezone(): Promise<void> {
  if (!isLoggedIn() || !isUserNormalOrTenant()) {
    return
  }

  const browserTimezone = guessBrowserTimezone()

  if (!browserTimezone) {
    return
  }

  const serverTimezone = getStringSetting('Core.Timezone', '')

  if (serverTimezone === '') {
    // Legacy sends UpdateUserTimezone without updating the local timezone observable.
    void updateUserTimezone(browserTimezone).catch(() => {})
    return
  }

  if (serverTimezone !== browserTimezone && readStoredBrowserTimezone() !== browserTimezone) {
    const choice = await askTimezoneChoice(serverTimezone, browserTimezone)

    if (choice === 'switch') {
      await applyBrowserTimezone(browserTimezone)
      return
    }

    if (choice !== 'keep') {
      return
    }
  }

  writeStoredBrowserTimezone(browserTimezone)
}

/** Legacy: setTimeout(initTimezone, 1000) after Settings.init. */
export function scheduleInitUserTimezone(): void {
  window.setTimeout(() => {
    void initUserTimezone()
  }, 1000)
}
