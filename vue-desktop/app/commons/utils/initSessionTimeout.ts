import { logout } from '@/commons/composables/useLogout'
import { useSettingsStore } from '@/commons/store'

import { runSessionTimeoutSilentSaves } from './sessionTimeoutSilentSave'

const LOGOUT_DELAY_MS = 500

let sessionTimeoutId: ReturnType<typeof setTimeout> | null = null
let sessionTimeoutInitialized = false

function clearSessionTimeout(): void {
  if (sessionTimeoutId != null) {
    clearTimeout(sessionTimeoutId)
    sessionTimeoutId = null
  }
}

function scheduleSessionTimeout(timeoutMinutes: number): void {
  clearSessionTimeout()

  if (timeoutMinutes <= 0) {
    return
  }

  sessionTimeoutId = setTimeout(() => {
    void handleSessionTimeout()
  }, timeoutMinutes * 60 * 1000)
}

async function handleSessionTimeout(): Promise<void> {
  await runSessionTimeoutSilentSaves()

  await new Promise<void>((resolve) => {
    window.setTimeout(resolve, LOGOUT_DELAY_MS)
  })

  await logout()
}

/**
 * Legacy SessionTimeoutWebclient manager — idle logout after inactivity.
 * Respects SessionTimeoutWebclient.Disabled and SessionTimeoutWebclient.TimeoutMinutes.
 */
export function initSessionTimeout(): void {
  if (sessionTimeoutInitialized) {
    return
  }

  sessionTimeoutInitialized = true

  const settingsStore = useSettingsStore()
  const disabled = settingsStore.getBool('SessionTimeoutWebclient.Disabled', false)
  const timeoutMinutes = settingsStore.getNumber('SessionTimeoutWebclient.TimeoutMinutes', 0)

  if (disabled || timeoutMinutes <= 0) {
    return
  }

  const reset = (): void => {
    scheduleSessionTimeout(timeoutMinutes)
  }

  document.body.addEventListener('click', reset)
  document.body.addEventListener('keydown', reset)

  reset()
}

export function disposeSessionTimeoutForTests(): void {
  clearSessionTimeout()
  sessionTimeoutInitialized = false
}
