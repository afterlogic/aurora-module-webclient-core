import { getStringSetting } from '@/commons/utils/settings'

import {
  getActiveLoginFormHashModuleName,
  type LoginFormSettingsReader,
} from './loginFormModule'

export const LOGIN_ROUTE_NAME = 'login'
export const RESET_PASSWORD_ROUTE_NAME = 'reset-password'
export const SIGNUP_ROUTE_NAME = 'signup'

const DEFAULT_LOGIN_HASH_MODULE_NAME = 'login'
const DEFAULT_RESET_PASSWORD_HASH_MODULE_NAME = 'reset-password'
const DEFAULT_SIGNUP_HASH_MODULE_NAME = 'signup'

function resolveStringSetting(
  settingsStore: LoginFormSettingsReader | undefined,
  key: string,
  defaultValue: string,
): string {
  if (settingsStore !== undefined) {
    return settingsStore.getString(key, defaultValue)
  }

  return getStringSetting(key, defaultValue)
}

export function getLoginHashModuleName(settingsStore?: LoginFormSettingsReader): string {
  return getActiveLoginFormHashModuleName(settingsStore)
}

export function getResetPasswordHashModuleName(settingsStore?: LoginFormSettingsReader): string {
  return resolveStringSetting(
    settingsStore,
    'StandardResetPassword.HashModuleName',
    DEFAULT_RESET_PASSWORD_HASH_MODULE_NAME,
  )
}

/** Vue Router path (leading slash, no hash). */
export function getLoginPath(settingsStore?: LoginFormSettingsReader): string {
  return `/${getLoginHashModuleName(settingsStore)}`
}

/** Vue Router path (leading slash, no hash). */
export function getResetPasswordPath(settingsStore?: LoginFormSettingsReader): string {
  return `/${getResetPasswordHashModuleName(settingsStore)}`
}

/** Legacy hash href (no slash after `#`). */
export function getLoginHash(settingsStore?: LoginFormSettingsReader): string {
  return `#${getLoginHashModuleName(settingsStore)}`
}

/** Legacy hash href (no slash after `#`). */
export function getResetPasswordHash(settingsStore?: LoginFormSettingsReader): string {
  return `#${getResetPasswordHashModuleName(settingsStore)}`
}

export function getSignupHashModuleName(): string {
  return getStringSetting('MailSignup.HashModuleName', DEFAULT_SIGNUP_HASH_MODULE_NAME)
}

/** Vue Router path (leading slash, no hash). */
export function getSignupPath(): string {
  return `/${getSignupHashModuleName()}`
}

/** Legacy hash href (no slash after `#`). */
export function getSignupHash(): string {
  return `#${getSignupHashModuleName()}`
}

/**
 * Anonymous default screen path from CoreWebclient.DefaultAnonymScreenHash.
 * Mirrors legacy Screens.init() default screen selection for anonymous users.
 */
export function getDefaultAnonymScreenPath(): string {
  const configured = getStringSetting('CoreWebclient.DefaultAnonymScreenHash', '')
    .trim()
    .toLowerCase()

  if (configured.length === 0) {
    return getLoginPath()
  }

  const loginModule = getLoginHashModuleName().toLowerCase()
  const resetPasswordModule = getResetPasswordHashModuleName().toLowerCase()
  const signupModule = getSignupHashModuleName().toLowerCase()

  if (configured === DEFAULT_LOGIN_HASH_MODULE_NAME || configured === loginModule) {
    return getLoginPath()
  }

  if (
    configured === DEFAULT_RESET_PASSWORD_HASH_MODULE_NAME ||
    configured === resetPasswordModule
  ) {
    return getResetPasswordPath()
  }

  if (configured === DEFAULT_SIGNUP_HASH_MODULE_NAME || configured === signupModule) {
    return getSignupPath()
  }

  return `/${configured}`
}

/**
 * Authenticated default screen path from CoreWebclient.DefaultUserScreenHash.
 * Mirrors legacy Screens.init() default screen selection for logged-in users.
 */
export function getDefaultUserScreenPath(): string {
  const configured = getStringSetting('CoreWebclient.DefaultUserScreenHash', 'mail')
    .trim()
    .toLowerCase()

  if (configured.length === 0) {
    return '/mail'
  }

  return `/${configured}`
}

export function isPublicAnonymousRoute(path: string): boolean {
  const normalizedPath = path.toLowerCase()
  const loginPath = getLoginPath().toLowerCase()
  const resetPasswordPath = getResetPasswordPath().toLowerCase()
  const signupPath = getSignupPath().toLowerCase()

  if (normalizedPath === loginPath) {
    return true
  }

  if (normalizedPath === resetPasswordPath || normalizedPath.startsWith(`${resetPasswordPath}/`)) {
    return true
  }

  if (normalizedPath === signupPath) {
    return true
  }

  return false
}
