import { getStringSetting } from '@/commons/utils/settings'
import { appDataStorage } from '@/commons/utils/storages/storages'
import { getStaticAssetUrl } from '@/commons/utils/staticAssetUrl'

const THEME_STYLESHEET_ID = 'aurora-theme-stylesheet'
const THEME_OVERRIDES_STYLESHEET_ID = 'aurora-theme-overrides'

/** Legacy theme CSS sets `.scroll-wrap .scroll-inner { overflow: hidden }` for jQuery customscroll. */
const LEGACY_SCROLL_OVERRIDE_CSS = `
.scroll-wrap .scroll-inner {
  overflow: auto !important;
  -webkit-overflow-scrolling: touch;
}
`
const RTL_LANGUAGES = ['Arabic', 'Hebrew', 'Persian'] as const

const DARK_SPLASH_VARS = {
  '--bootstrap-bg': '#1a1a1a',
  '--bootstrap-spinner-track': '#333333',
  '--bootstrap-spinner-color': '#dac073',
} as const

const LIGHT_SPLASH_VARS = {
  '--bootstrap-bg': '#ffffff',
  '--bootstrap-spinner-track': '#e8e8e8',
  '--bootstrap-spinner-color': '#c5ac60',
} as const

export function getThemeList(): string[] {
  const raw = appDataStorage.getItem('CoreWebclient.ThemeList') as unknown

  if (!Array.isArray(raw)) {
    return ['Default']
  }

  return raw.filter((theme): theme is string => typeof theme === 'string' && theme.length > 0)
}

export function getValidatedTheme(theme?: string): string {
  const themeList = getThemeList()
  const candidate = theme ?? getStringSetting('CoreWebclient.Theme', 'Default')

  if (candidate && themeList.includes(candidate)) {
    return candidate
  }

  if (themeList.includes('Default')) {
    return 'Default'
  }

  return themeList[0] ?? 'Default'
}

export function isDarkTheme(theme: string): boolean {
  return /dark/i.test(theme)
}

export function isRtlLanguage(language?: string): boolean {
  const lang = language ?? getStringSetting('Core.Language', 'English')

  return (RTL_LANGUAGES as readonly string[]).includes(lang)
}

function getThemeStylesheetHref(theme: string): string {
  return getStaticAssetUrl(`static/styles/themes/${theme}/styles.css`)
}

function injectLegacyStyleOverrides(): void {
  let style = document.getElementById(THEME_OVERRIDES_STYLESHEET_ID) as HTMLStyleElement | null

  if (!style) {
    style = document.createElement('style')
    style.id = THEME_OVERRIDES_STYLESHEET_ID
    document.head.appendChild(style)
  }

  style.textContent = LEGACY_SCROLL_OVERRIDE_CSS
}

export function loadThemeStylesheet(theme: string): void {
  const href = getThemeStylesheetHref(theme)
  const existing = document.getElementById(THEME_STYLESHEET_ID) as HTMLLinkElement | null

  if (existing?.href.endsWith(href)) {
    injectLegacyStyleOverrides()
    return
  }

  existing?.remove()

  const link = document.createElement('link')
  link.id = THEME_STYLESHEET_ID
  link.rel = 'stylesheet'
  link.type = 'text/css'
  link.href = href
  document.head.appendChild(link)
  injectLegacyStyleOverrides()
}

function applyBootstrapSplashVars(theme: string): void {
  const vars = isDarkTheme(theme) ? DARK_SPLASH_VARS : LIGHT_SPLASH_VARS
  const root = document.documentElement

  for (const [name, value] of Object.entries(vars)) {
    root.style.setProperty(name, value)
  }
}

function applyHtmlFeatureClasses(root: HTMLElement): void {
  const testElement = document.createElement('div')

  testElement.style.cssText = 'transition:all'
  if (testElement.style.transition === 'all') {
    root.classList.add('csstransitions')
  } else {
    root.classList.add('no-csstransitions')
  }

  testElement.style.cssText = 'animation-name:a'
  if (testElement.style.animationName === 'a') {
    root.classList.add('cssanimations')
  }

  if (typeof CSS !== 'undefined' && CSS.supports('flex-wrap', 'wrap')) {
    root.classList.add('flexwrap')
  }
}

export function applyDocumentTheme(): void {
  const theme = getValidatedTheme()
  const rtl = isRtlLanguage()
  const root = document.documentElement

  root.dataset.theme = theme
  root.classList.remove('ltr', 'rtl', 'csstransitions', 'no-csstransitions', 'cssanimations', 'flexwrap')
  root.classList.add(rtl ? 'rtl' : 'ltr', 'aurora-legacy-theme')
  root.dir = rtl ? 'rtl' : 'ltr'
  applyHtmlFeatureClasses(root)

  applyBootstrapSplashVars(theme)
  loadThemeStylesheet(theme)
}
