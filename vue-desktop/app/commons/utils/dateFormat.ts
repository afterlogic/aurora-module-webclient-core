import type { Locale } from 'date-fns'

import {
  ar,
  bg,
  cs,
  da,
  de,
  el,
  enUS,
  es,
  et,
  fi,
  fr,
  he,
  hu,
  it,
  ja,
  ko,
  lt,
  lv,
  nb,
  nl,
  pl,
  pt,
  ptBR,
  ro,
  ru,
  sl,
  sv,
  th,
  tr,
  uk,
  vi,
  zhCN,
  zhTW,
} from 'date-fns/locale'

function padDatePart(value: number): string {
  return String(value).padStart(2, '0')
}

export function parseClientDate(value: string, dateFormat: string): Date | null {
  const trimmed = value.trim()

  if (!trimmed) {
    return null
  }

  const formatParts = dateFormat.toLowerCase().split(/[^a-z]+/).filter(Boolean)
  const valueParts = trimmed.split(/[^0-9]+/).filter(Boolean)

  if (formatParts.length < 3 || valueParts.length < 3) {
    return null
  }

  const partMap: Record<string, number> = {}

  for (let index = 0; index < formatParts.length; index += 1) {
    const key = formatParts[index]
    const part = Number(valueParts[index])

    if (!key || Number.isNaN(part)) {
      return null
    }

    partMap[key[0] as string] = part
  }

  const year = partMap.y
  const month = partMap.m
  const day = partMap.d

  if (year == null || month == null || day == null) {
    return null
  }

  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }

  return date
}

export function formatClientDate(date: Date, dateFormat: string): string {
  const year = date.getFullYear()
  const month = padDatePart(date.getMonth() + 1)
  const day = padDatePart(date.getDate())

  return dateFormat
    .replace(/yyyy/gi, String(year))
    .replace(/mm/gi, month)
    .replace(/dd/gi, day)
}

/** Converts CoreWebclient date format to @vuepic/vue-datepicker input tokens. */
export function toDatepickerInputFormat(userFormat: string): string {
  return userFormat.replace(/YYYY/g, 'yyyy').replace(/Month/g, 'MMMM').replace(/DD/g, 'dd')
}

const DATEPICKER_LOCALES: Record<string, Locale> = {
  Arabic: ar,
  Bulgarian: bg,
  'Chinese-Simplified': zhCN,
  'Chinese-Traditional': zhTW,
  Czech: cs,
  Danish: da,
  Dutch: nl,
  English: enUS,
  Estonian: et,
  Finnish: fi,
  French: fr,
  German: de,
  Greek: el,
  Hebrew: he,
  Hungarian: hu,
  Italian: it,
  Japanese: ja,
  Korean: ko,
  Latvian: lv,
  Lithuanian: lt,
  Norwegian: nb,
  Persian: enUS,
  Polish: pl,
  Portuguese: pt,
  'Portuguese-Brazil': ptBR,
  'Portuguese-Portuguese': pt,
  Romanian: ro,
  Russian: ru,
  Serbian: enUS,
  Slovenian: sl,
  Spanish: es,
  Swedish: sv,
  Thai: th,
  Turkish: tr,
  Ukrainian: uk,
  Vietnamese: vi,
}

export function getDatepickerLocale(language: string | undefined): Locale {
  return DATEPICKER_LOCALES[language ?? 'English'] ?? enUS
}
