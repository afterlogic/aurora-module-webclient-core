const DAY_MS = 24 * 60 * 60 * 1000

export type CookieSameSite = 'Strict' | 'Lax' | 'None'

export interface CookieOptions {
  expiresDays?: number
  maxAgeSeconds?: number
  expires?: Date
  secure?: boolean
  sameSite?: CookieSameSite
}

function normalizeCookieOptions(options?: CookieOptions | number): CookieOptions | undefined {
  if (typeof options === 'number') {
    return { expiresDays: options }
  }

  return options
}

function appendCookieAttributes(cookie: string, options?: CookieOptions): string {
  if (!options) {
    return cookie
  }

  if (typeof options.maxAgeSeconds === 'number') {
    cookie += `; max-age=${options.maxAgeSeconds}`
  } else if (options.expires instanceof Date && !Number.isNaN(options.expires.getTime())) {
    cookie += `; expires=${options.expires.toUTCString()}`
  } else if (typeof options.expiresDays === 'number') {
    const expires = new Date(Date.now() + options.expiresDays * DAY_MS)
    cookie += `; expires=${expires.toUTCString()}`
  }

  if (options.secure) {
    cookie += '; secure'
  }

  if (options.sameSite) {
    cookie += `; samesite=${options.sameSite}`
  }

  return cookie
}

export function setCookie(key: string, value: string, options?: CookieOptions | number): void {
  let cookie = `${key}=${value}; path=/`
  cookie = appendCookieAttributes(cookie, normalizeCookieOptions(options))
  document.cookie = cookie
}
