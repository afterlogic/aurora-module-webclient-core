import { t } from '@/commons/i18n/i18n'

export interface RefreshIntervalOption {
  name: string
  value: number
}

const REFRESH_INTERVAL_VALUES = [0, 1, 3, 5, 10, 15, 20, 30] as const

export function getRefreshIntervalOptions(): RefreshIntervalOption[] {
  return REFRESH_INTERVAL_VALUES.map((value) => ({
    name:
      value === 0
        ? t('COREWEBCLIENT/LABEL_REFRESH_OFF')
        : t('COREWEBCLIENT/LABEL_MINUTES_PLURAL', { COUNT: String(value) }, undefined, value),
    value,
  }))
}

export function resolveRefreshIntervalMinutes(
  savedMinutes: number,
  options: RefreshIntervalOption[],
): number {
  const matched = options.find((option) => option.value === savedMinutes)

  if (matched) {
    return matched.value
  }

  const offOption = options.find((option) => option.value === 0)

  return offOption?.value ?? options[0]?.value ?? 0
}
