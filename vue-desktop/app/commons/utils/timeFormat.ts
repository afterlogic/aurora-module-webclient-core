import { getStringSetting } from '@/commons/utils/settings'

export const TimeFormat = {
  F24: '0',
  F12: '1',
} as const

export type TimeFormatValue = (typeof TimeFormat)[keyof typeof TimeFormat]

const TIME_FORMAT_VALUES = new Set<string>(Object.values(TimeFormat))

export function parseTimeFormat(value: unknown, defaultValue: TimeFormatValue): TimeFormatValue {
  const normalized =
    typeof value === 'number' && Number.isFinite(value) ? String(Math.trunc(value)) : value

  if (typeof normalized === 'string' && TIME_FORMAT_VALUES.has(normalized)) {
    return normalized as TimeFormatValue
  }

  return defaultValue
}

export function is24HourTimeFormat(value?: unknown): boolean {
  const format =
    value !== undefined
      ? parseTimeFormat(value, TimeFormat.F24)
      : parseTimeFormat(getStringSetting('Core.TimeFormat', TimeFormat.F24), TimeFormat.F24)

  return format === TimeFormat.F24
}
