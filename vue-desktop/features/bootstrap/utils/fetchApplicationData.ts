import type { ApiClientPostParams, ResultObject, createApiClient } from '@/api/ajax'
import { applyLocalTranslationOverrides } from '@/commons/store/i18n.store'
import { applyDocumentTheme } from '@/commons/utils/theme'
import {
  setAppData,
  setTranslations,
  type ApplicationDataSnapshot,
} from '@/commons/utils/storages/storages'

import {
  getBootstrapLanguage,
  getLanguageRequestParameters,
} from './bootstrapLanguage'

// Bootstrap runs before the Vue app mounts and before Tanstack Query's
// retry logic is wired up (queryClient is attached after this resolves),
// so a transient 5xx here (proxy hiccup, backend restart mid-request) has
// no other retry path — it would otherwise permanently strand the user on
// a blank page with only a console.error, since these two calls are the
// only thing gating app mount. Both are read-only, so retrying is safe.
async function postBootstrapCall<Params, ResultType>(
  client: ApplicationDataClient,
  params: ApiClientPostParams<Params>,
  { retries = 2, delayMs = 800 }: { retries?: number, delayMs?: number } = {},
): Promise<ResultObject<ResultType>> {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await client.post<Params, ResultType>(params)
    } catch (error) {
      const aborted = params.signal?.aborted === true
      if (aborted || attempt >= retries) {
        throw error
      }
      await new Promise((resolve) => setTimeout(resolve, delayMs * (attempt + 1)))
    }
  }
}

type ApplicationDataClient = ReturnType<typeof createApiClient>

type AppDataApiPayload = {
  Result?: {
    Core?: {
      Language?: string
    }
  }
  AuthenticatedUserId?: boolean | number
}

function getAppDataLanguageFromPayload(payload: unknown): string {
  if (!payload || typeof payload !== 'object') {
    return ''
  }

  const language = (payload as AppDataApiPayload).Result?.Core?.Language

  return typeof language === 'string' ? language : ''
}

export interface FetchApplicationDataOptions {
  client: ApplicationDataClient
  language?: string
  signal?: AbortSignal
}

export interface FetchApplicationDataResult {
  language: string
}

export function applyApplicationData({ appData, translations }: ApplicationDataSnapshot): void {
  setTranslations(applyLocalTranslationOverrides(translations))
  setAppData(appData)
  applyDocumentTheme()
}

function parseTranslationPayload(rawTranslations: unknown): Record<string, unknown> {
  if (rawTranslations && typeof rawTranslations === 'object') {
    return rawTranslations as Record<string, unknown>
  }
  if (typeof rawTranslations !== 'string') {
    return {}
  }

  const jsonStart = rawTranslations.indexOf('{')
  const jsonText = jsonStart > 0 ? rawTranslations.slice(jsonStart) : rawTranslations
  return JSON.parse(jsonText) as Record<string, unknown>
}

export async function fetchAndApplyApplicationData(
  options: FetchApplicationDataOptions,
): Promise<FetchApplicationDataResult> {
  const requestedLanguage = options.language ?? getBootstrapLanguage()
  const languageParameters = getLanguageRequestParameters(requestedLanguage)

  const appDataResponse = await postBootstrapCall<
    { Language?: string },
    Record<string, unknown>
  >(options.client, {
    module: 'Core',
    method: 'GetAppData',
    parameters: languageParameters,
    signal: options.signal,
  })

  const serverLanguage = getAppDataLanguageFromPayload(appDataResponse)
  const resolvedLanguage = serverLanguage !== '' ? serverLanguage : requestedLanguage
  const translationResponse = await postBootstrapCall<{ Language?: string }, string>(
    options.client,
    {
      module: 'CoreWebclient',
      method: 'GetTranslation',
      parameters: languageParameters,
      signal: options.signal,
    },
  )

  const rawTranslations = translationResponse.Result
  const translations = parseTranslationPayload(rawTranslations)
  const entryData = document.getElementById('aurora-entry-data')?.textContent
  const entrySettings = entryData ? (JSON.parse(entryData) as Record<string, object>) : {}
  const appData = { ...appDataResponse.Result }
  for (const [module, settings] of Object.entries(entrySettings)) {
    appData[module] = { ...(appData[module] as object | undefined), ...settings }
  }

  applyApplicationData({
    appData: { ...appData, AuthenticatedUserId: appDataResponse.AuthenticatedUserId },
    translations,
  })

  return {
    language: resolvedLanguage,
  }
}
