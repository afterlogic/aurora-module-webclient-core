import { ref } from 'vue'

import { patchAppDataSection } from '@/commons/utils/storages/storages'

import type { TimeFormatValue } from './timeFormat'
import type { DesktopClientPreference } from './parseCommonSettings'

const coreSettingsRevision = ref(0)

export function notifyCoreBootstrapSettingsChanged(): void {
  coreSettingsRevision.value += 1
}

export function getCoreBootstrapSettingsRevision(): typeof coreSettingsRevision {
  return coreSettingsRevision
}

export interface CoreBootstrapSettingsPatch {
  siteName?: string
  language?: string
  timeFormat?: TimeFormatValue
  dateFormat?: string
  theme?: string
  desktopClientPreference?: DesktopClientPreference
  mobileTheme?: string
  autoRefreshIntervalMinutes?: number
  allowDesktopNotifications?: boolean
}

export function updateCoreBootstrapSettings(patch: CoreBootstrapSettingsPatch): void {
  const corePatch: Record<string, unknown> = {}
  const coreWebclientPatch: Record<string, unknown> = {}
  const coreMobilePatch: Record<string, unknown> = {}

  if (patch.siteName !== undefined) {
    corePatch.SiteName = patch.siteName
  }

  if (patch.language !== undefined) {
    corePatch.Language = patch.language
  }

  if (patch.timeFormat !== undefined) {
    corePatch.TimeFormat = patch.timeFormat
  }

  if (patch.dateFormat !== undefined) {
    corePatch.DateFormat = patch.dateFormat
  }

  if (patch.theme !== undefined) {
    coreWebclientPatch.Theme = patch.theme
  }

  if (patch.desktopClientPreference !== undefined) {
    coreWebclientPatch.DesktopClientPreference = patch.desktopClientPreference
  }

  if (patch.autoRefreshIntervalMinutes !== undefined) {
    coreWebclientPatch.AutoRefreshIntervalMinutes = patch.autoRefreshIntervalMinutes
  }

  if (patch.allowDesktopNotifications !== undefined) {
    coreWebclientPatch.AllowDesktopNotifications = patch.allowDesktopNotifications
  }

  if (patch.mobileTheme !== undefined) {
    coreMobilePatch.Theme = patch.mobileTheme
  }

  if (Object.keys(corePatch).length > 0) {
    patchAppDataSection('Core', corePatch)
  }

  if (Object.keys(coreWebclientPatch).length > 0) {
    patchAppDataSection('CoreWebclient', coreWebclientPatch)
  }

  if (Object.keys(coreMobilePatch).length > 0) {
    patchAppDataSection('CoreMobileWebclient', coreMobilePatch)
  }

  notifyCoreBootstrapSettingsChanged()
}
