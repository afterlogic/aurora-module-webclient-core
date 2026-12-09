/// <reference types="vite/client" />
/// <reference path="./src/types/summernote.d.ts" />

interface ImportMetaEnv {
  /** Origin of the PHP legacy webclient (e.g. `http://localhost:8081`). */
  readonly VITE_WEBCLIENT_BACKEND_ORIGIN?: string
  readonly VITE_OAUTH_BACKEND_ORIGIN?: string
  /** Host-root path of the legacy webclient (`/aurora/`, `/`). Set by build.sh. */
  readonly VITE_API_PATH?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

interface Grecaptcha {
  render: (container: string | HTMLElement, parameters: { sitekey: string }) => number
  getResponse: (widgetId?: number) => string
  reset: (widgetId?: number) => void
}

interface Turnstile {
  render: (
    container: string | HTMLElement,
    parameters: { sitekey: string; size?: string },
  ) => string
  getResponse: (widgetId: string) => string
  reset: (widgetId: string) => void
  execute: (widgetId: string) => void
  remove: (widgetId: string) => void
}

interface Window {
  grecaptcha?: Grecaptcha
  turnstile?: Turnstile
  [key: `ShowRecaptcha${string}`]: (() => void) | undefined
}
