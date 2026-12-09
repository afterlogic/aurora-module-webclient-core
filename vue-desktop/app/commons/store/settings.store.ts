import { defineStore } from 'pinia'
import { computed } from 'vue'

import { t } from '@/commons/i18n/i18n'
import { getAppDataRevision } from '@/commons/utils/appDataRevision'
import { isPgpSupported } from '@/commons/utils/isPgpSupported'
import { isMobileDevice } from '@/commons/utils/browser'
import { resolveWebclientActionUrl } from '@/commons/utils/resolveWebclientActionUrl'
import { isEmptyString } from '@/commons/utils/settings'
import { appDataStorage } from '@/commons/utils/storages/storages'
import { getRequestParam } from '@/commons/utils/url'
import {
  getActiveLoginFormModule,
  getActiveLoginFormSettingKey,
  isMailLoginFormActive,
} from '@/commons/utils/loginFormModule'
import {
  getLoginHash,
  getLoginHashModuleName,
  getLoginPath,
  getResetPasswordHash,
  getResetPasswordHashModuleName,
  getResetPasswordPath,
  getSignupHash,
  getSignupHashModuleName,
  getSignupPath,
} from '@/commons/utils/loginHashRoutes'
import { is24HourTimeFormat } from '@/commons/utils/timeFormat'
import { SortOrder, type SortOrderValue } from '@/features/mail/config/messageTypes'
import {
  StarredMessagesSource,
  parseStarredMessagesSource,
  type StarredMessagesSourceValue,
} from '@/features/mail/config/starredMessagesSource'

export interface LanguageItem {
  name: string
  value: string
}

export interface MailModuleSettings {
  allowUnifiedInbox: boolean
  allowSpamFolder: boolean
  allowTemplateFolders: boolean
  allowAlwaysRefreshFolders: boolean
  ignoreImapSubscription: boolean
  foldersExpandedByDefault: boolean
  allowAddNewFolderOnMainScreen: boolean
  allowShowMessagesCountInFolderList: boolean
  showMessagesCountInFolderList: boolean
  allowChangeStarredMessagesSource: boolean
  starredMessagesSource: StarredMessagesSourceValue
  allowUserGroupsInComposeAutocomplete: boolean
}

export interface MailSortListItem {
  sortBy: string
  langConst: string
}

export interface MailMessageListSettings {
  mailsPerPage: number
  useMeRecipientForMessages: boolean
  defaultSortBy: string
  defaultSortOrder: SortOrderValue
  messagesSortByAllow: boolean
  messagesSortByList: MailSortListItem[]
  allowSearchMessagesBySubject: boolean
  allowSpamFolder: boolean
  allowTemplateFolders: boolean
  userDateFormat: string
}

export interface MailMessageViewerSettings {
  allowQuickReply: boolean
  defaultFontName: string
  messageBodyTruncationThreshold: number
  allowSearchMessagesBySubject: boolean
  prefixesToRemoveBeforeSearchMessagesBySubject: string[]
  useMeRecipientForMessages: boolean
  markMessageSeenWhenViewing: boolean
  disableRtlRendering: boolean
  use24HourTimeFormat: boolean
  userDateFormat: string
}

export interface MailSensitivityModuleSettings {
  isAvailable: boolean
}

export interface OpenPgpModuleSettings {
  isAvailable: boolean
  enableOpenPgpInMail: boolean
  rememberPassphrase: boolean
}

export interface OpenPgpFilesModuleSettings {
  isAvailable: boolean
  enableSelfDestructingMessages: boolean
  enablePublicLinkLifetime: boolean
  selfDestructMessageHash: string
}

export interface PredefinedScheduleItem {
  DayOfWeek: string
  Hour: string
}

export interface MailScheduledMessagesModuleSettings {
  isAvailable: boolean
  scheduledFolderName: string
  predefinedSchedule: PredefinedScheduleItem[]
}

export interface MailNotesModuleSettings {
  isAvailable: boolean
  displayNotesButton: boolean
}

export interface ComposeToolbarSettings {
  composeToolbarOrder: string[]
  allowQuickSendOnCompose: boolean
}

export interface ComposeLifecycleSettings {
  allowAutosaveInDrafts: boolean
  autoSaveIntervalSeconds: number
}

export interface ComposeEditorImageResizeOption {
  labelKey: string
  value: string
}

export interface ComposeEditorSettings {
  allowComposePlainText: boolean
  allowEditHtmlSource: boolean
  allowInsertImage: boolean
  imageUploadSizeLimit: number
  allowHorizontalLineButton: boolean
  allowChangeInputDirection: boolean
  alwaysTryUseImageWhilePasting: boolean
  imageResizeOptions: ComposeEditorImageResizeOption[]
  allowInsertTemplateOnCompose: boolean
  maxTemplatesCountOnCompose: number
  defaultFontName: string
  defaultFontSize: number
}

export interface TwoFactorSettings {
  isAvailable: boolean
  allowSecurityKeys: boolean
  allowAuthenticatorApp: boolean
  allowBackupCodes: boolean
  allowUsedDevices: boolean
  trustDevicesForDays: number
  allowTrustedDevices: boolean
}

const DEFAULT_COMPOSE_TOOLBAR_ORDER = [
  'back',
  'send',
  'save',
  'importance',
  'MailSensitivity',
  'confirmation',
  'OpenPgp',
]

const DEFAULT_IMAGE_RESIZER_OPTIONS: Record<string, string> = {
  'MAILWEBCLIENT/ACTION_MAKE_IMAGE_SMALL': '300px',
  'MAILWEBCLIENT/ACTION_MAKE_IMAGE_MEDIUM': '600px',
  'MAILWEBCLIENT/ACTION_MAKE_IMAGE_LARGE': '1200px',
  'MAILWEBCLIENT/ACTION_MAKE_IMAGE_ORIGINAL': '',
}

function parseSortList(raw: unknown): MailSortListItem[] {
  if (!Array.isArray(raw)) {
    return []
  }

  return raw
    .map((entry) => {
      if (!entry || typeof entry !== 'object') {
        return null
      }

      const item = entry as Record<string, unknown>
      const sortBy = typeof item.SortBy === 'string' ? item.SortBy : ''
      const langConst = typeof item.LangConst === 'string' ? item.LangConst : ''

      if (!sortBy || !langConst) {
        return null
      }

      return { sortBy, langConst }
    })
    .filter((entry): entry is MailSortListItem => entry != null)
}

function parsePredefinedSchedule(raw: unknown): PredefinedScheduleItem[] {
  if (!Array.isArray(raw)) {
    return []
  }

  return raw
    .filter((entry): entry is Record<string, unknown> => !!entry && typeof entry === 'object')
    .map((entry) => ({
      DayOfWeek: typeof entry.DayOfWeek === 'string' ? entry.DayOfWeek : '',
      Hour: typeof entry.Hour === 'string' || typeof entry.Hour === 'number' ? String(entry.Hour) : '',
    }))
    .filter((entry) => entry.DayOfWeek !== '' && entry.Hour !== '')
}

export const useSettingsStore = defineStore('settings', () => {
  const appDataRevision = getAppDataRevision()

  function get(key: string): string | null {
    // Re-read bootstrap appData after patches (e.g. Mail.UpdateSettings).
    void appDataRevision.value
    return appDataStorage.getItem(key)
  }

  function getString(key: string, defaultValue = ''): string {
    const value = get(key) as unknown

    if (typeof value === 'string') {
      return value
    }

    if (value == null) {
      return defaultValue
    }

    return String(value)
  }

  function getBool(key: string, defaultValue: boolean): boolean {
    const value = get(key) as unknown

    if (value === true || value === 'true' || value === 'True') {
      return true
    }

    if (value === false || value === 'false' || value === 'False') {
      return false
    }

    return defaultValue
  }

  function getNumber(key: string, defaultValue: number): number {
    const value = get(key) as unknown

    if (typeof value === 'number') {
      return value
    }

    if (typeof value === 'string' && value.length > 0) {
      const parsed = Number(value)

      return Number.isNaN(parsed) ? defaultValue : parsed
    }

    return defaultValue
  }

  function getArray(key: string, defaultValue: string[] = []): string[] {
    const value = get(key) as unknown

    if (Array.isArray(value)) {
      return value.filter((entry): entry is string => typeof entry === 'string')
    }

    if (typeof value === 'string' && value !== '') {
      try {
        const parsed = JSON.parse(value) as unknown

        if (Array.isArray(parsed)) {
          return parsed.filter((entry): entry is string => typeof entry === 'string')
        }
      } catch {
        return defaultValue
      }
    }

    return defaultValue
  }

  function getObject<T extends Record<string, string>>(key: string, defaultValue: T): T {
    const value = get(key) as unknown

    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const result = {} as Record<string, string>

      for (const [entryKey, entryValue] of Object.entries(value as Record<string, unknown>)) {
        if (typeof entryValue === 'string') {
          result[entryKey] = entryValue
        }
      }

      return Object.keys(result).length > 0 ? (result as T) : defaultValue
    }

    if (typeof value === 'string' && value !== '') {
      try {
        const parsed = JSON.parse(value) as unknown

        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          const result = {} as Record<string, string>

          for (const [entryKey, entryValue] of Object.entries(parsed as Record<string, unknown>)) {
            if (typeof entryValue === 'string') {
              result[entryKey] = entryValue
            }
          }

          return Object.keys(result).length > 0 ? (result as T) : defaultValue
        }
      } catch {
        return defaultValue
      }
    }

    return defaultValue
  }

  function isClientModuleAvailable(moduleName: string): boolean {
    const raw = get('Core.AvailableClientModules') as unknown

    if (!Array.isArray(raw)) {
      return false
    }

    return raw.includes(moduleName)
  }

  function isMobileView(): boolean {
    return getNumber('CoreWebclient.IsMobile', -1) === 1
  }

  // Core.TenantName can be JSON null or (on backend errors) boolean false — never pass
  // non-strings through URLSearchParams (boolean false becomes TenantName="false").
  const tenantName = computed(() => {
    const name = get('Core.TenantName') as unknown

    return typeof name === 'string' ? name : (getRequestParam('tenant') ?? '')
  })

  const logoUrl = computed(() =>
    resolveWebclientActionUrl(getString('BrandingWebclient.TabsbarLogo', '')),
  )
  const topIframeUrl = computed(() =>
    resolveWebclientActionUrl(getString('BrandingWebclient.TopIframeUrl', '')),
  )
  const topIframeHeightPx = computed(() => getNumber('BrandingWebclient.TopIframeHeightPx', 0))
  const hideLogout = computed(() => getBool('CoreWebclient.HideLogout', false))
  const allowMobile = computed(() => getBool('CoreWebclient.AllowMobile', false))
  const allowClientDebug = computed(() => getBool('CoreWebclient.AllowClientDebug', false))
  const debugMode = computed(() => getRequestParam('debugmode') != null)
  const showLogout = computed(() => !hideLogout.value)
  // Legacy HeaderView: Browser.mobileDevice && Settings.AllowMobile
  const showMobileSwitcher = computed(() => allowMobile.value && isMobileDevice())
  // Legacy shows Debug when `?debugmode` is present; click is gated by AllowClientDebug.
  const showDebug = computed(() => debugMode.value)
  const showTopIframe = computed(() => topIframeUrl.value !== '' && topIframeHeightPx.value > 0)

  const loginFormModule = computed(() => getActiveLoginFormModule())
  const isMailLoginForm = computed(() => isMailLoginFormActive())
  const demoLogin = computed(() => getString(getActiveLoginFormSettingKey(undefined, 'DemoLogin')))
  const demoPassword = computed(() => getString(getActiveLoginFormSettingKey(undefined, 'DemoPassword')))
  const infoText = computed(() => getString(getActiveLoginFormSettingKey(undefined, 'InfoText')))
  const bottomInfoHtmlText = computed(() =>
    getString(getActiveLoginFormSettingKey(undefined, 'BottomInfoHtmlText')),
  )
  const customLoginUrl = computed(() =>
    getString(getActiveLoginFormSettingKey(undefined, 'CustomLoginUrl')),
  )
  const customLogoUrl = computed(() =>
    resolveWebclientActionUrl(getString('BrandingWebclient.LoginLogo')),
  )
  const allowChangeLanguage = computed(
    () =>
      getBool(getActiveLoginFormSettingKey(undefined, 'AllowChangeLanguage'), false) &&
      !isMobileView(),
  )
  const useDropdownLanguagesView = computed(() =>
    getBool(getActiveLoginFormSettingKey(undefined, 'UseDropdownLanguagesView'), false),
  )
  const isDemo = computed(() => getBool('CoreWebclient.IsDemo', false))
  const loginSignMeType = computed(() =>
    getNumber(getActiveLoginFormSettingKey(undefined, 'LoginSignMeType'), 0),
  )
  const useSignMe = computed(() => loginSignMeType.value === 2)
  const signMeDefaultOn = computed(() => loginSignMeType.value === 1)
  const showForgotPassword = computed(() => isClientModuleAvailable('StandardResetPassword'))
  const loginHashModuleName = computed(() => getLoginHashModuleName())
  const loginPath = computed(() => getLoginPath())
  const loginHash = computed(() => getLoginHash())
  const resetPasswordHash = computed(() => getResetPasswordHash())
  const showRecaptcha = computed(
    () =>
      isClientModuleAvailable('RecaptchaWebclientPlugin') &&
      getBool('RecaptchaWebclientPlugin.ShowRecaptcha', false),
  )
  const recaptchaPublicKey = computed(() => getString('RecaptchaWebclientPlugin.PublicKey'))
  const recaptchaLimitCount = computed(() => getNumber('RecaptchaWebclientPlugin.LimitCount', 0))
  const showTurnstile = computed(
    () =>
      isClientModuleAvailable('CloudflareTurnstileWebclientPlugin') &&
      getBool('CloudflareTurnstileWebclientPlugin.ShowTurnstile', false),
  )
  const turnstileSiteKey = computed(() => getString('CloudflareTurnstileWebclientPlugin.SiteKey'))
  const showOAuth = computed(() => isClientModuleAvailable('OAuthIntegratorWebclient'))
  const currentLanguage = computed(() => getString('Core.Language', 'English'))
  const languages = computed((): LanguageItem[] => {
    const raw = get('CoreWebclient.LanguageListWithNames') as unknown

    if (!Array.isArray(raw)) {
      return []
    }

    return raw as LanguageItem[]
  })
  const languageDropdownItems = computed(() =>
    languages.value.map((language) => ({
      value: language.value,
      label: language.name,
    })),
  )
  const headingSelectLanguage = computed(() => {
    const siteNameSetting = getString('Core.SiteName')
    const siteName = isEmptyString(siteNameSetting)
      ? t(
          isMailLoginForm.value
            ? 'MAILLOGINFORMWEBCLIENT/HEADING_DEFAULT_SITENAME'
            : 'STANDARDLOGINFORMWEBCLIENT/HEADING_DEFAULT_SITENAME',
        )
      : siteNameSetting

    return t(
      isMailLoginForm.value
        ? 'MAILLOGINFORMWEBCLIENT/HEADING_SELECT_LANGUAGE'
        : 'STANDARDLOGINFORMWEBCLIENT/HEADING_SELECT_LANGUAGE',
      { SITENAME: siteName },
    )
  })
  const hasBottomText = computed(() => bottomInfoHtmlText.value.length > 0)
  const hasInfoText = computed(() => infoText.value.length > 0)

  const twoFactorSettings = computed((): TwoFactorSettings => {
    const trustDevicesForDays = getNumber('TwoFactorAuth.TrustDevicesForDays', 0)

    return {
      isAvailable: isClientModuleAvailable('TwoFactorAuth'),
      allowSecurityKeys: getBool('TwoFactorAuth.AllowSecurityKeys', false),
      allowAuthenticatorApp: getBool('TwoFactorAuth.AllowAuthenticatorApp', false),
      allowBackupCodes: getBool('TwoFactorAuth.AllowBackupCodes', false),
      allowUsedDevices: getBool('TwoFactorAuth.AllowUsedDevices', false),
      trustDevicesForDays,
      allowTrustedDevices: trustDevicesForDays > 0,
    }
  })

  const resetPasswordHashModuleName = computed(() => getResetPasswordHashModuleName())
  const resetPasswordPath = computed(() => getResetPasswordPath())
  const resetPasswordCustomLogoUrl = computed(() =>
    resolveWebclientActionUrl(getString('StandardResetPassword.CustomLogoUrl')),
  )
  const resetPasswordBottomInfoHtmlText = computed(() =>
    getString('StandardResetPassword.BottomInfoHtmlText'),
  )
  const resetPasswordSiteName = computed(() => {
    const siteNameSetting = getString('Core.SiteName')

    return isEmptyString(siteNameSetting) ? '' : siteNameSetting
  })
  const resetPasswordHasBottomText = computed(() => resetPasswordBottomInfoHtmlText.value.length > 0)

  const isMailSignupAvailable = computed(() => isClientModuleAvailable('MailSignup'))
  const signupHashModuleName = computed(() => getSignupHashModuleName())
  const signupPath = computed(() => getSignupPath())
  const signupHash = computed(() => getSignupHash())
  const signupCustomLogoUrl = computed(() =>
    resolveWebclientActionUrl(getString('MailSignup.CustomLogoUrl')),
  )
  const signupInfoText = computed(() => getString('MailSignup.InfoText'))
  const signupBottomInfoHtmlText = computed(() => getString('MailSignup.BottomInfoHtmlText'))
  const signupDomainList = computed(() => {
    const domains = getArray('MailSignup.DomainList')

    return domains.length > 0 ? domains : ['no domain set']
  })
  const signupServerModuleName = computed(() => getString('MailSignup.ServerModuleName', 'MailSignup'))
  const signupHasBottomText = computed(() => signupBottomInfoHtmlText.value.length > 0)
  const signupHasInfoText = computed(() => signupInfoText.value.length > 0)

  const mailModuleSettings = computed((): MailModuleSettings => ({
    allowUnifiedInbox: getBool('Mail.AllowUnifiedInbox', true),
    allowSpamFolder: getBool('MailWebclient.AllowSpamFolder', true),
    allowTemplateFolders: getBool('Mail.AllowTemplateFolders', false),
    allowAlwaysRefreshFolders: getBool('Mail.AllowAlwaysRefreshFolders', false),
    ignoreImapSubscription: getBool('Mail.IgnoreImapSubscription', false),
    foldersExpandedByDefault: getBool('MailWebclient.FoldersExpandedByDefault', false),
    allowAddNewFolderOnMainScreen: getBool('MailWebclient.AllowAddNewFolderOnMainScreen', false),
    allowShowMessagesCountInFolderList: getBool(
      'MailWebclient.AllowShowMessagesCountInFolderList',
      false,
    ),
    showMessagesCountInFolderList: getBool('MailWebclient.ShowMessagesCountInFolderList', false),
    allowChangeStarredMessagesSource: getBool(
      'MailWebclient.AllowChangeStarredMessagesSource',
      false,
    ),
    starredMessagesSource: parseStarredMessagesSource(
      get('MailWebclient.StarredMessagesSource'),
      StarredMessagesSource.InboxOnly,
    ),
    allowUserGroupsInComposeAutocomplete: getBool(
      'MailWebclient.AllowUserGroupsInComposeAutocomplete',
      true,
    ),
  }))

  const mailMessageListSettings = computed((): MailMessageListSettings => {
    const defaultSortOrderRaw = get('Mail.MessagesSortBy.DefaultSortOrder')
    const defaultSortOrder: SortOrderValue =
      defaultSortOrderRaw === 'asc' || Number(defaultSortOrderRaw) === 0
        ? SortOrder.Asc
        : SortOrder.Desc

    return {
      mailsPerPage: getNumber('MailWebclient.MailsPerPage', 20),
      useMeRecipientForMessages: getBool('MailWebclient.UseMeRecipientForMessages', true),
      defaultSortBy: String(get('Mail.MessagesSortBy.DefaultSortBy') ?? 'arrival'),
      defaultSortOrder,
      messagesSortByAllow: getBool('Mail.MessagesSortBy.Allow', false),
      messagesSortByList: parseSortList(get('Mail.MessagesSortBy.List') as unknown),
      allowSearchMessagesBySubject: getBool('MailWebclient.AllowSearchMessagesBySubject', false),
      allowSpamFolder: getBool('MailWebclient.AllowSpamFolder', true),
      allowTemplateFolders: getBool('Mail.AllowTemplateFolders', false),
      userDateFormat: getString('CoreWebclient.DateFormat', 'MM/DD/YYYY'),
    }
  })

  const mailMessageViewerSettings = computed((): MailMessageViewerSettings => ({
    allowQuickReply: getBool('MailWebclient.AllowQuickReply', false),
    defaultFontName: getString('MailWebclient.DefaultFontName', 'Tahoma'),
    messageBodyTruncationThreshold: getNumber('MailWebclient.MessageBodyTruncationThreshold', 650000),
    allowSearchMessagesBySubject: getBool('MailWebclient.AllowSearchMessagesBySubject', false),
    prefixesToRemoveBeforeSearchMessagesBySubject: getArray(
      'MailWebclient.PrefixesToRemoveBeforeSearchMessagesBySubject',
      [],
    ),
    useMeRecipientForMessages: getBool('MailWebclient.UseMeRecipientForMessages', true),
    markMessageSeenWhenViewing: getBool('MailWebclient.MarkMessageSeenWhenViewing', true),
    disableRtlRendering: getBool('MailWebclient.DisableRtlRendering', false),
    use24HourTimeFormat: is24HourTimeFormat(),
    userDateFormat: getString('CoreWebclient.DateFormat', 'MM/DD/YYYY'),
  }))

  const mailSensitivityModuleSettings = computed((): MailSensitivityModuleSettings => ({
    isAvailable:
      isClientModuleAvailable('MailSensitivityWebclientPlugin') &&
      !getBool('MailSensitivityWebclientPlugin.Disabled', false),
  }))

  const openPgpModuleSettings = computed((): OpenPgpModuleSettings => {
    const moduleAvailable = isClientModuleAvailable('OpenPgpWebclient')

    return {
      isAvailable: moduleAvailable && isPgpSupported(),
      enableOpenPgpInMail:
        moduleAvailable &&
        isPgpSupported() &&
        getBool('OpenPgpWebclient.EnableModule', false),
      rememberPassphrase: getBool('OpenPgpWebclient.RememberPassphrase', false),
    }
  })

  const openPgpFilesModuleSettings = computed((): OpenPgpFilesModuleSettings => {
    const moduleAvailable = isClientModuleAvailable('OpenPgpFilesWebclient') && isPgpSupported()

    return {
      isAvailable: moduleAvailable,
      enableSelfDestructingMessages:
        moduleAvailable && getBool('OpenPgpFilesWebclient.EnableSelfDestructingMessages', true),
      enablePublicLinkLifetime: getBool('OpenPgpFilesWebclient.EnablePublicLinkLifetime', true),
      selfDestructMessageHash: 'self-destruct',
    }
  })

  const mailScheduledMessagesModuleSettings = computed((): MailScheduledMessagesModuleSettings => ({
    isAvailable:
      isClientModuleAvailable('MailScheduledMessages') &&
      !getBool('MailScheduledMessages.Disabled', false),
    scheduledFolderName: getString('MailScheduledMessages.ScheduledFolderName', 'Scheduled'),
    predefinedSchedule: parsePredefinedSchedule(get('MailScheduledMessages.PredefinedSchedule')),
  }))

  const mailNotesModuleSettings = computed((): MailNotesModuleSettings => ({
    isAvailable:
      !getBool('MailNotesPlugin.Disabled', false) &&
      (isClientModuleAvailable('MailNotesPlugin') || get('MailNotesPlugin') != null),
    displayNotesButton: getBool('MailNotesPlugin.DisplayNotesButton', false),
  }))

  const composeToolbarSettings = computed((): ComposeToolbarSettings => ({
    composeToolbarOrder: getArray('MailWebclient.ComposeToolbarOrder', [
      ...DEFAULT_COMPOSE_TOOLBAR_ORDER,
    ]),
    allowQuickSendOnCompose: getBool('MailWebclient.AllowQuickSendOnCompose', false),
  }))

  const composeLifecycleSettings = computed((): ComposeLifecycleSettings => ({
    allowAutosaveInDrafts: getBool('Mail.AllowAutosaveInDrafts', true),
    autoSaveIntervalSeconds: getNumber('Mail.AutoSaveIntervalSeconds', 60),
  }))

  const composeEditorSettings = computed((): ComposeEditorSettings => {
    const rawResizerOptions = getObject(
      'MailWebclient.TextEditorImageResizerOptions',
      DEFAULT_IMAGE_RESIZER_OPTIONS,
    )

    const imageResizeOptions = Object.entries(rawResizerOptions).map(([labelKey, value]) => ({
      labelKey,
      value,
    }))

    return {
      allowComposePlainText: getBool('MailWebclient.AllowComposePlainText', false),
      allowEditHtmlSource: getBool('MailWebclient.AllowEditHtmlSource', false),
      allowInsertImage: getBool('Mail.AllowInsertImage', true),
      imageUploadSizeLimit: getNumber('Mail.ImageUploadSizeLimit', 0),
      allowHorizontalLineButton: getBool('MailWebclient.AllowHorizontalLineButton', false),
      allowChangeInputDirection:
        getBool('CoreWebclient.IsRTL', false) ||
        getBool('MailWebclient.AllowChangeInputDirection', true),
      alwaysTryUseImageWhilePasting: getBool('MailWebclient.AlwaysTryUseImageWhilePasting', true),
      imageResizeOptions,
      allowInsertTemplateOnCompose: getBool('Mail.AllowInsertTemplateOnCompose', false),
      maxTemplatesCountOnCompose: getNumber('Mail.MaxTemplatesCountOnCompose', 100),
      defaultFontName: getString('MailWebclient.DefaultFontName', 'Tahoma'),
      defaultFontSize: getNumber('MailWebclient.DefaultFontSize', 3),
    }
  })

  return {
    get,
    getString,
    getBool,
    getNumber,
    getArray,
    getObject,
    isClientModuleAvailable,
    isMobileView,
    tenantName,
    logoUrl,
    topIframeUrl,
    topIframeHeightPx,
    hideLogout,
    allowMobile,
    allowClientDebug,
    debugMode,
    showLogout,
    showMobileSwitcher,
    showDebug,
    showTopIframe,
    loginFormModule,
    isMailLoginForm,
    demoLogin,
    demoPassword,
    infoText,
    bottomInfoHtmlText,
    customLoginUrl,
    customLogoUrl,
    allowChangeLanguage,
    useDropdownLanguagesView,
    isDemo,
    loginSignMeType,
    useSignMe,
    signMeDefaultOn,
    showForgotPassword,
    loginHashModuleName,
    loginPath,
    loginHash,
    resetPasswordHash,
    showRecaptcha,
    recaptchaPublicKey,
    recaptchaLimitCount,
    showTurnstile,
    turnstileSiteKey,
    showOAuth,
    currentLanguage,
    languages,
    languageDropdownItems,
    headingSelectLanguage,
    hasBottomText,
    hasInfoText,
    twoFactorSettings,
    resetPasswordHashModuleName,
    resetPasswordPath,
    resetPasswordCustomLogoUrl,
    resetPasswordBottomInfoHtmlText,
    resetPasswordSiteName,
    resetPasswordHasBottomText,
    isMailSignupAvailable,
    signupHashModuleName,
    signupPath,
    signupHash,
    signupCustomLogoUrl,
    signupInfoText,
    signupBottomInfoHtmlText,
    signupDomainList,
    signupServerModuleName,
    signupHasBottomText,
    signupHasInfoText,
    mailModuleSettings,
    mailMessageListSettings,
    mailMessageViewerSettings,
    mailSensitivityModuleSettings,
    openPgpModuleSettings,
    openPgpFilesModuleSettings,
    mailScheduledMessagesModuleSettings,
    mailNotesModuleSettings,
    composeToolbarSettings,
    composeLifecycleSettings,
    composeEditorSettings,
  }
})

export type SettingsStore = ReturnType<typeof useSettingsStore>
