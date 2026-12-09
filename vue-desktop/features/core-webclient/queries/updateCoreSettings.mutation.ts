import { useMutation } from '@tanstack/vue-query'

import type { TimeFormatValue } from '../utils/timeFormat'
import type { DesktopClientPreference } from '../utils/parseCommonSettings'
import { postCoreMethod } from '../utils/coreApi'

export interface UpdateCoreSettingsParameters extends Record<string, unknown> {
  Theme: string
  DesktopClientPreference?: DesktopClientPreference
  MobileTheme: string
  TimeFormat: TimeFormatValue
  AutoRefreshIntervalMinutes: number
  AllowDesktopNotifications: boolean
  Language: string
  DateFormat?: string
}

export function useUpdateCoreSettingsMutation() {
  return useMutation({
    mutationFn: (parameters: UpdateCoreSettingsParameters) => postCoreMethod('UpdateSettings', parameters),
  })
}
