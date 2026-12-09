import { getRawSetting } from '@/commons/utils/settings'

function isAuthenticatedUserId(value: unknown): boolean {
  if (value === true || value === 'true' || value === 'True') {
    return true
  }

  if (typeof value === 'number' && value > 0) {
    return true
  }

  if (typeof value === 'string' && value.length > 0) {
    const parsed = Number(value)

    return !Number.isNaN(parsed) && parsed > 0
  }

  return false
}

/** Matches legacy App.getUserRole() !== Anonymous — driven by bootstrap appData only. */
export function isLoggedIn(): boolean {
  return isAuthenticatedUserId(getRawSetting('AuthenticatedUserId'))
}
