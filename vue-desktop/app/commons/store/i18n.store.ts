import { defineStore } from 'pinia'
import { ref } from 'vue'

import { i18nStorage } from '@/commons/utils/storages/storages'
import { bumpLocaleGeneration } from '@/commons/i18n/localeGeneration'

/**
 * Hardcoded translation keys that are not shipped by the backend.
 * Always English, for every locale.
 */
export const LOCAL_TRANSLATION_OVERRIDES: Record<string, string> = {
  'COREWEBCLIENT/LINK_RETURN_TO_ORIGINAL_VERSION': 'return to original version',
  'MAILWEBCLIENT/ACTION_OPEN_PREV_MESSAGE': 'Previous message',
  'MAILWEBCLIENT/ACTION_OPEN_NEXT_MESSAGE': 'Next message',
  'MAILWEBCLIENT/ACTION_UNSUBSCRIBE_MESSAGE': 'Unsubscribe',
  'MAILWEBCLIENT/REPORT_UNSUBSCRIBE_MESSAGE_SUCCESS': 'You have successfully unsubscribed from these messages.',
  'MAILWEBCLIENT/ERROR_UNSUBSCRIBE_MESSAGE_FAIL': 'There has been an error trying to unsubscribe.',
  'MAILWEBCLIENT/CONFIRM_UNSUBSCRIBE_WITH_EMAIL':
    'A message will be sent to <b style="word-break: break-word;">%RECIPIENT%</b> in order to unsubscribe from these messages.',
  'MAILWEBCLIENT/CONFIRM_UNSUBSCRIBE_WITH_EMAIL_AND_SUBJECT':
    'A message with subject <b style="word-break: break-word;">%SUBJECT%</b> will be sent to <b style="word-break: break-word;">%RECIPIENT%</b> in order to unsubscribe from these messages.',
}

/** Merges local overrides into a translations map (mutates and returns the same object). */
export function applyLocalTranslationOverrides(
  translations: Record<string, unknown>,
): Record<string, unknown> {
  return Object.assign(translations, LOCAL_TRANSLATION_OVERRIDES)
}

export const useI18nStore = defineStore('i18n', () => {
  const localeVersion = ref(0)
  const language = ref('English')

  function get(key: string): string | null {
    return i18nStorage.getItem(key)
  }

  function setLanguage(nextLanguage: string): void {
    language.value = nextLanguage
  }

  function applyLocale(nextLanguage: string): void {
    language.value = nextLanguage
    localeVersion.value += 1
    bumpLocaleGeneration()
  }

  return {
    localeVersion,
    language,
    get,
    setLanguage,
    applyLocale,
  }
})
