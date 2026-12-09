import { useI18nStore } from '@/commons/store'
import { getAppDataRevision } from '@/commons/utils/appDataRevision'
import { getLocaleGeneration } from '@/commons/i18n/localeGeneration'

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0
}

function stripTags(html: string): string {
  return html.replace(/<[^>]*>/gim, '')
}

function getPlural(language: string, number: number): number {
  const n = Math.trunc(number)

  switch (language) {
    case 'Arabic':
      return n === 0
        ? 0
        : n === 1
          ? 1
          : n === 2
            ? 2
            : n % 100 >= 3 && n % 100 <= 10
              ? 3
              : n % 100 >= 11
                ? 4
                : 5
    case 'Bulgarian':
      return n === 1 ? 0 : 1
    case 'Chinese-Simplified':
    case 'Japanese':
    case 'Korean':
    case 'Persian':
    case 'Thai':
    case 'Vietnamese':
      return 0
    case 'Chinese-Traditional':
      return n === 1 ? 0 : 1
    case 'Czech':
      return n === 1 ? 0 : n >= 2 && n <= 4 ? 1 : 2
    case 'Danish':
    case 'Dutch':
    case 'English':
    case 'Estonian':
    case 'Finnish':
    case 'French':
    case 'German':
    case 'Greek':
    case 'Hebrew':
    case 'Hungarian':
    case 'Italian':
    case 'Norwegian':
    case 'Portuguese-Portuguese':
    case 'Portuguese-Brazil':
    case 'Spanish':
    case 'Swedish':
    case 'Turkish':
      return n === 1 ? 0 : 1
    case 'Latvian':
      return n % 10 === 1 && n % 100 !== 11 ? 0 : n !== 0 ? 1 : 2
    case 'Lithuanian':
      return n % 10 === 1 && n % 100 !== 11
        ? 0
        : n % 10 >= 2 && (n % 100 < 10 || n % 100 >= 20)
          ? 1
          : 2
    case 'Polish':
    case 'Russian':
    case 'Serbian':
    case 'Ukrainian':
      return n % 10 === 1 && n % 100 !== 11
        ? 0
        : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)
          ? 1
          : 2
    case 'Romanian':
      return n === 1 ? 0 : n === 0 || (n % 100 > 0 && n % 100 < 20) ? 1 : 2
    case 'Slovenian':
      return n % 10 === 1 && n % 100 !== 11 ? 0 : n % 10 === 2 && n % 100 !== 12 ? 1 : 2
    default:
      return 0
  }
}

function resolveTranslationKey(key: string): string | null {
  const i18nStore = useI18nStore()
  const direct = i18nStore.get(key)

  if (isNonEmptyString(direct)) {
    return direct
  }

  const fallbackKey = key.replace('MOBILEWEBCLIENT', 'WEBCLIENT')
  const fallback = i18nStore.get(fallbackKey)

  return isNonEmptyString(fallback) ? fallback : null
}

export function t(
  key: string,
  valueList?: Record<string, string>,
  defaultValue?: string,
  pluralCount?: number,
): string {
  const i18nStore = useI18nStore()
  getLocaleGeneration().value
  i18nStore.$state.localeVersion
  getAppDataRevision().value

  let result = isNonEmptyString(defaultValue) ? defaultValue : key

  if (isNonEmptyString(key)) {
    const translation = resolveTranslationKey(key)

    if (translation) {
      result = translation
    }
  }

  if (typeof pluralCount === 'number') {
    const language = i18nStore.language
    const pluralIndex = getPlural(language, pluralCount)
    const pluralParts = result.split('|')

    result =
      pluralParts[pluralIndex] ??
      (pluralParts[0] ? pluralParts[0] : result)
  }

  if (valueList) {
    for (const valueName of Object.keys(valueList)) {
      const reg = new RegExp(`%${valueName}%`, 'g')
      const sanitizedValue = stripTags(valueList[valueName] ?? '')

      result = result.replace(reg, sanitizedValue)
    }
  }

  return result
}
