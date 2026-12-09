import { getRawSetting } from '@/commons/utils/settings'

/** Legacy parity: CalendarWebclient.getWeekStartsOn() / jQuery UI datepicker `firstDay`. */
export function getWeekStartsOn(): number {
  const raw = getRawSetting('Calendar')

  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const weekStartsOn = (raw as Record<string, unknown>).WeekStartsOn

    if (weekStartsOn != null) {
      const parsed = Number(weekStartsOn)

      if (Number.isFinite(parsed) && parsed >= 0) {
        return Math.trunc(parsed)
      }
    }
  }

  return 0
}
