import {
  AUTH_TOKEN_COOKIE_KEY,
  AURORA_LANG_ON_LOGIN_COOKIE_KEY,
  AURORA_SELECTED_LANG_COOKIE_KEY,
} from '@/commons/config/cookies'
import { setCookie, type CookieOptions, type CookieSameSite } from '@/commons/utils/cookies'

interface ParsedSetCookie {
  name: string
  value: string
  maxAgeSeconds?: number
  expires?: Date
  secure?: boolean
  sameSite?: CookieSameSite
}

function parseSameSite(value: string): CookieSameSite | undefined {
  const normalized = value.trim()

  if (normalized === 'Strict' || normalized === 'Lax' || normalized === 'None') {
    return normalized
  }

  return undefined
}

function parseSetCookieHeader(header: string): ParsedSetCookie | null {
  const parts = header.split(';').map((part) => part.trim())

  if (parts.length === 0) {
    return null
  }

  const nameValue = parts[0]

  if (!nameValue) {
    return null
  }

  const equalsIndex = nameValue.indexOf('=')

  if (equalsIndex === -1) {
    return null
  }

  const parsed: ParsedSetCookie = {
    name: nameValue.slice(0, equalsIndex),
    value: nameValue.slice(equalsIndex + 1),
  }

  for (const attribute of parts.slice(1)) {
    const attributeEqualsIndex = attribute.indexOf('=')
    const attributeName =
      attributeEqualsIndex === -1
        ? attribute.toLowerCase()
        : attribute.slice(0, attributeEqualsIndex).toLowerCase()
    const attributeValue =
      attributeEqualsIndex === -1 ? '' : attribute.slice(attributeEqualsIndex + 1)

    if (attributeName === 'max-age') {
      const maxAgeSeconds = Number.parseInt(attributeValue, 10)

      if (!Number.isNaN(maxAgeSeconds)) {
        parsed.maxAgeSeconds = maxAgeSeconds
      }
    } else if (attributeName === 'expires') {
      const expires = new Date(attributeValue)

      if (!Number.isNaN(expires.getTime())) {
        parsed.expires = expires
      }
    } else if (attributeName === 'secure') {
      parsed.secure = true
    } else if (attributeName === 'samesite') {
      parsed.sameSite = parseSameSite(attributeValue)
    }
  }

  return parsed
}

function getSetCookieHeaders(response: Response): string[] {
  if (typeof response.headers.getSetCookie === 'function') {
    return response.headers.getSetCookie()
  }

  const singleHeader = response.headers.get('set-cookie')

  return singleHeader ? [singleHeader] : []
}

export class CookieStorage implements Storage {
  public getItem(key: string): string | null {
    return document.cookie.split('; ').find(row => row.startsWith(`${key}=`))?.split('=')[1] ?? null
  }

  public setItem(key: string, value: string, options?: CookieOptions): void {
    setCookie(key, value, options)
  }

  public removeItem(key: string): void {
    document.cookie = `${key}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`
  }

  public clear(): void {
    document.cookie.split('; ').forEach(row => {
      const [key] = row.split('=')
      document.cookie = `${key}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`
    })
  }

  public key(index: number): string | null {
    return document.cookie.split('; ')[index]?.split('=')[0] ?? null
  }

  public size(): number {
    return document.cookie.split('; ').length
  }

  public get length(): number {
    return document.cookie.split('; ').length
  }

  /**
   * Mirrors non-auth Set-Cookie handling for language and other client-readable cookies.
   * AuthToken is HttpOnly and managed by the browser from the original Set-Cookie header.
   */
  public syncFromResponse(response: Response): void {
    for (const header of getSetCookieHeaders(response)) {
      const parsed = parseSetCookieHeader(header)

      if (!parsed) {
        continue
      }

      if (parsed.name === AUTH_TOKEN_COOKIE_KEY) {
        continue
      }

      const options: CookieOptions = {
        secure: parsed.secure,
        sameSite: parsed.sameSite,
      }

      if (typeof parsed.maxAgeSeconds === 'number') {
        options.maxAgeSeconds = parsed.maxAgeSeconds
      } else if (parsed.expires instanceof Date) {
        options.expires = parsed.expires
      }

      if (
        parsed.value === '' &&
        ((typeof parsed.maxAgeSeconds === 'number' && parsed.maxAgeSeconds <= 0) ||
          (parsed.expires instanceof Date && parsed.expires.getTime() <= Date.now()))
      ) {
        this.removeItem(parsed.name)
        continue
      }

      this.setItem(parsed.name, parsed.value, options)
    }
  }

  public syncLanguageFromParameters(parameters?: Record<string, unknown>): void {
    const language = parameters?.Language

    if (typeof language !== 'string' || language === '') {
      return
    }

    const options = { expiresDays: 30 }

    this.setItem(AURORA_LANG_ON_LOGIN_COOKIE_KEY, language, options)
    this.setItem(AURORA_SELECTED_LANG_COOKIE_KEY, language, options)
  }
}
