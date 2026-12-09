import { getApiBaseUrl, isViteDevServer } from '@/commons/config/api'
import { AUTH_TOKEN_COOKIE_KEY } from '@/commons/config/cookies'
import {
  beginAjaxDebugRequest,
  endAjaxDebugRequest,
  registerAjaxDebugInfo,
} from '@/commons/utils/ajaxDebug'
import { ensureDeviceId } from '@/commons/utils/device'
import { NOT_DISPLAYED_ERROR_CODE } from '@/commons/utils/apiErrorCodes'
import { parseApiResponseText } from '@/commons/utils/parseApiResponse'
import { cookieStorage } from '@/commons/utils/storages/storages'

import { processApiResponse, type ApiRequestContext } from './processApiResponse'

export interface ApiClientPostParams<Params = Record<string, unknown>> {
  module: string
  method: string
  parameters?: Params
  signal?: AbortSignal
}

interface ApiClientUploadParams<Params = Record<string, unknown>> {
  module: string
  method: string
  file: File
  parameters?: Params
  fieldName?: string
  signal?: AbortSignal
  progress?: UploadingProgress
}

export interface ResultObject<R = unknown, SR = unknown> {
  AuthenticatedUserId: boolean | number
  '@Time': string
  '@TimeApiInit': string
  Module: string
  Method: string
  SubscriptionsResult: SR | null
  Result: R
  ErrorCode?: number
  ErrorMessage?: string
}

export interface UploadingProgressEvent {
  total: number
  loaded: number
  percentage: number
}

export class UploadingProgress {
  private total: number = 0
  private loaded: number = 0
  private readonly listeners = new Map<
    'progress',
    Set<(event: UploadingProgressEvent) => void>
  >()

  static fromFile(file: File): UploadingProgress {
    return new UploadingProgress({ total: file.size })
  }

  constructor({ total }: { total: number }) {
    this.total = total
  }

  getTotal(): number {
    return this.total
  }

  getLoaded(): number {
    return this.loaded
  }

  getPercentage(): number {
    if (this.total === 0) {
      return 0
    }

    return (this.loaded / this.total) * 100
  }

  setLoaded(loaded: number): this {
    return this.setProgress(loaded)
  }

  setProgress(loaded: number, total?: number): this {
    if (total !== undefined) {
      this.total = total
    }

    this.loaded = loaded
    this.dispatchProgress()

    return this
  }

  addEventListener(
    event: 'progress',
    callback: (event: UploadingProgressEvent) => void,
  ): void {
    let callbacks = this.listeners.get(event)

    if (!callbacks) {
      callbacks = new Set()
      this.listeners.set(event, callbacks)
    }

    callbacks.add(callback)
  }

  removeEventListener(
    event: 'progress',
    callback: (event: UploadingProgressEvent) => void,
  ): void {
    this.listeners.get(event)?.delete(callback)
  }

  private createEvent(): UploadingProgressEvent {
    return {
      total: this.total,
      loaded: this.loaded,
      percentage: this.getPercentage(),
    }
  }

  private dispatchProgress(): void {
    const progressEvent = this.createEvent()

    this.listeners.get('progress')?.forEach((callback) => {
      callback(progressEvent)
    })
  }
}

class ApiClient {
  private allowRequests = true

  constructor(
    private readonly _baseUrl: string,
    private readonly _getBearerToken: () => string | Promise<string>,
    private readonly _getTenantName: () => string | Promise<string> = () => '',
  ) {}

  private stopRequests(): void {
    this.allowRequests = false
  }

  /** Stops further API requests (in-flight ones already started are unaffected). */
  public stopSendRequests(): void {
    this.stopRequests()
  }

  private createBlockedResponse<
    ResultType = unknown,
    SubscriptionsResultType = null,
  >(): ResultObject<ResultType, SubscriptionsResultType> {
    return {
      AuthenticatedUserId: false,
      '@Time': '',
      '@TimeApiInit': '',
      Module: '',
      Method: '',
      SubscriptionsResult: null,
      Result: false as ResultType,
      ErrorCode: NOT_DISPLAYED_ERROR_CODE,
    }
  }

  private processResponse<ResultType, SubscriptionsResultType>(
    response: ResultObject<ResultType, SubscriptionsResultType>,
    request: ApiRequestContext,
  ): ResultObject<ResultType, SubscriptionsResultType> {
    return processApiResponse(response, request, () => this.stopRequests())
  }

  private async resolveTenantName(): Promise<string> {
    const tenant = await this._getTenantName()

    return typeof tenant === 'string' ? tenant : ''
  }

  private async createParametersQueryString<Params = Record<string, unknown>>({ module, method, parameters }: { module: string, method: string, parameters: Params }): Promise<URLSearchParams> {
    const tenant = await this.resolveTenantName()

    return new URLSearchParams({
      Module: module,
      Method: method,
      Parameters: JSON.stringify(parameters ?? {}),
      TenantName: tenant,
    });
  }

  private async createRequestHeaders(options?: {
    sendClientHeader?: boolean
  }): Promise<Headers> {
    const bearerToken = await this._getBearerToken()
    const sendClientHeader = options?.sendClientHeader !== false

    const headers = new Headers({
      'X-DeviceId': ensureDeviceId(),
    })

    if (sendClientHeader) {
      headers.set('X-Client', 'WebClient')
    }

    if (bearerToken) {
      headers.set('Authorization', `Bearer ${bearerToken}`)
    }

    return headers
  }

  public async post<
    Params = Record<string, unknown>,
    ResultType = unknown,
    SubscriptionsResultType = null,
  >({
    module,
    method,
    parameters,
    signal,
  }: ApiClientPostParams<Params>): Promise<ResultObject<ResultType, SubscriptionsResultType>> {
    if (!this.allowRequests) {
      return this.createBlockedResponse<ResultType, SubscriptionsResultType>()
    }

    const debugRequestId = beginAjaxDebugRequest(module, method, parameters)
    const body = await this.createParametersQueryString({ module, method, parameters })
    const headers = await this.createRequestHeaders()

    cookieStorage.syncLanguageFromParameters(parameters as Record<string, unknown> | undefined)

    let url = this._baseUrl

    if (isViteDevServer()) {
      url = `${this._baseUrl}/${module}::${method}`
    }

    try {
      const resp = await fetch(url, {
        method: 'POST',
        body,
        headers,
        signal,
        credentials: import.meta.env.DEV ? 'include' : 'same-origin',
      })

      cookieStorage.syncFromResponse(resp)

      const text = await resp.text()
      const response = parseApiResponseText<ResultObject<ResultType, SubscriptionsResultType>>(text)

      endAjaxDebugRequest(debugRequestId, {
        statusText: resp.statusText,
        responseText: text,
        failed: !resp.ok,
      })

      return this.processResponse(response, { module, method })
    } catch (error) {
      endAjaxDebugRequest(debugRequestId, {
        statusText: error instanceof Error ? error.message : 'error',
        failed: true,
      })
      throw error
    }
  }

  private async createUploadFormData<Params = Record<string, unknown>>({
    module,
    method,
    file,
    parameters,
    fieldName = 'jua-uploader',
  }: Pick<
    ApiClientUploadParams<Params>,
    'module' | 'method' | 'file' | 'parameters' | 'fieldName'
  >): Promise<FormData> {
    const tenant = await this.resolveTenantName()
    const formData = new FormData()

    formData.append('jua-post-type', 'ajax')
    formData.append(fieldName, file, file.name)
    formData.append('Module', module)
    formData.append('Method', method)
    formData.append('Parameters', JSON.stringify(parameters ?? {}))
    formData.append('TenantName', tenant)

    return formData
  }

  private async createUploadRequestHeaders(): Promise<Headers> {
    const bearerToken = await this._getBearerToken()

    const headers = new Headers({
      'X-Client': 'WebClient',
      'X-DeviceId': ensureDeviceId(),
    })

    if (bearerToken) {
      headers.set('Authorization', `Bearer ${bearerToken}`)
    }

    return headers
  }

  public async upload<
    Params = Record<string, unknown>,
    ResultType = unknown,
    SubscriptionsResultType = null,
  >(
    opts: ApiClientUploadParams<Params>,
  ): Promise<ResultObject<ResultType, SubscriptionsResultType>> {
    if (opts.progress) {
      return this.uploadXHR(opts as ApiClientUploadParams<Params> & { progress: UploadingProgress })
    }

    return this.uploadFetch(opts)
  }

  public async uploadFetch<
    Params = Record<string, unknown>,
    ResultType = unknown,
    SubscriptionsResultType = null,
  >({
    module,
    method,
    file,
    parameters,
    fieldName = 'jua-uploader',
    signal,
  }: Omit<ApiClientUploadParams<Params>, 'progress'>): Promise<
    ResultObject<ResultType, SubscriptionsResultType>
  > {
    if (!this.allowRequests) {
      return this.createBlockedResponse<ResultType, SubscriptionsResultType>()
    }

    const debugRequestId = beginAjaxDebugRequest(module, method, parameters)
    const formData = await this.createUploadFormData({
      module,
      method,
      file,
      parameters,
      fieldName,
    })
    const headers = await this.createUploadRequestHeaders()

    cookieStorage.syncLanguageFromParameters(parameters as Record<string, unknown> | undefined)

    try {
      const resp = await fetch(this._baseUrl, {
        method: 'POST',
        body: formData,
        headers,
        signal,
        credentials: import.meta.env.DEV ? 'include' : 'same-origin',
      })

      cookieStorage.syncFromResponse(resp)

      const text = await resp.text()
      const response = parseApiResponseText<ResultObject<ResultType, SubscriptionsResultType>>(text)

      endAjaxDebugRequest(debugRequestId, {
        statusText: resp.statusText,
        responseText: text,
        failed: !resp.ok,
      })

      return this.processResponse(response, { module, method })
    } catch (error) {
      endAjaxDebugRequest(debugRequestId, {
        statusText: error instanceof Error ? error.message : 'error',
        failed: true,
      })
      throw error
    }
  }

  public async uploadXHR<
    Params = Record<string, unknown>,
    ResultType = unknown,
    SubscriptionsResultType = null,
  >({
    module,
    method,
    file,
    parameters,
    fieldName = 'jua-uploader',
    signal,
    progress,
  }: ApiClientUploadParams<Params> & { progress: UploadingProgress }): Promise<
    ResultObject<ResultType, SubscriptionsResultType>
  > {
    if (!this.allowRequests) {
      return this.createBlockedResponse<ResultType, SubscriptionsResultType>()
    }

    const debugRequestId = beginAjaxDebugRequest(module, method, parameters)
    const formData = await this.createUploadFormData({
      module,
      method,
      file,
      parameters,
      fieldName,
    })
    const headers = await this.createUploadRequestHeaders()

    cookieStorage.syncLanguageFromParameters(parameters as Record<string, unknown> | undefined)

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()

      xhr.open('POST', this._baseUrl)
      xhr.withCredentials = true
      xhr.responseType = 'text'

      headers.forEach((value, key) => {
        xhr.setRequestHeader(key, value)
      })

      xhr.upload.addEventListener('progress', (event) => {
        if (!event.lengthComputable) {
          progress.setLoaded(event.loaded)
          return
        }

        progress.setProgress(event.loaded, event.total)
      })

      const abortRequest = () => {
        xhr.abort()
      }

      if (signal) {
        if (signal.aborted) {
          endAjaxDebugRequest(debugRequestId, {
            statusText: 'Aborted',
            failed: true,
          })
          reject(new DOMException('The operation was aborted.', 'AbortError'))
          return
        }

        signal.addEventListener('abort', abortRequest, { once: true })
      }

      xhr.addEventListener('load', () => {
        if (signal) {
          signal.removeEventListener('abort', abortRequest)
        }

        const text = xhr.responseText
        const failed = xhr.status < 200 || xhr.status >= 300

        endAjaxDebugRequest(debugRequestId, {
          statusText: xhr.statusText,
          responseText: text,
          failed,
        })

        try {
          const response = parseApiResponseText<ResultObject<ResultType, SubscriptionsResultType>>(
            text,
          )

          resolve(this.processResponse(response, { module, method }))
        } catch (error) {
          reject(error)
        }
      })

      xhr.addEventListener('error', () => {
        if (signal) {
          signal.removeEventListener('abort', abortRequest)
        }

        endAjaxDebugRequest(debugRequestId, {
          statusText: 'Network error',
          failed: true,
        })

        reject(new TypeError('Network request failed'))
      })

      xhr.addEventListener('abort', () => {
        if (signal) {
          signal.removeEventListener('abort', abortRequest)
        }

        endAjaxDebugRequest(debugRequestId, {
          statusText: 'Aborted',
          failed: true,
        })

        reject(new DOMException('The operation was aborted.', 'AbortError'))
      })

      xhr.send(formData)
    })
  }
}

function getBearerToken(): string {
  return cookieStorage.getItem(AUTH_TOKEN_COOKIE_KEY) ?? ''
}

export function createApiClient(
  getTenantName: () => string | Promise<string> = () => '',
): ApiClient {
  return new ApiClient(getApiBaseUrl(), getBearerToken, getTenantName)
}

let ajaxClient: ApiClient | null = null

export function initAjax(getTenantName: () => string | Promise<string>): void {
  ajaxClient = createApiClient(getTenantName)
  registerAjaxDebugInfo()
}

export function getAjax(): ApiClient {
  if (!ajaxClient) {
    throw new Error('ApiClient is not initialized')
  }

  return ajaxClient
}
