import { computed, ref, watch } from 'vue'

import { useReportPanel } from '@/commons/composables/useReportPanel'
import { getLocaleGeneration } from '@/commons/i18n/localeGeneration'
import { t } from '@/commons/i18n/i18n'
import { isMobileView } from '@/commons/utils/settings'
import { applyDocumentTheme } from '@/commons/utils/theme'
import { reloadApplicationLocale } from '@/features/bootstrap/utils/reloadApplicationLocale'

import { useSettingsTabLifecycle } from '@/features/settings/composables/useSettingsTabLifecycle'

import { useCommonSettings } from './useCommonSettings'
import { useUpdateCoreSettingsMutation } from '../queries/updateCoreSettings.mutation'
import { getDateFormatsForSelector } from '../utils/dateFormats'
import {
  getRefreshIntervalOptions,
  resolveRefreshIntervalMinutes,
} from '../utils/refreshIntervals'
import { type TimeFormatValue } from '../utils/timeFormat'
import { updateCoreBootstrapSettings } from '../utils/updateCoreBootstrapSettings'

const COMMON_SETTINGS_TAB_NAME = 'common'

export function useCommonSettingsForm() {
  const { settings: savedSettings } = useCommonSettings()
  const updateSettingsMutation = useUpdateCoreSettingsMutation()
  const { showReport } = useReportPanel()
  const localeGeneration = getLocaleGeneration()

  const selectedTheme = ref(savedSettings.value.theme)
  const selectedDesktopClient = ref(savedSettings.value.desktopClientPreference)
  const selectedMobileTheme = ref(savedSettings.value.mobileTheme)
  const selectedLanguage = ref(savedSettings.value.language)
  const autoRefreshInterval = ref(savedSettings.value.autoRefreshIntervalMinutes)
  const timeFormat = ref<TimeFormatValue>(savedSettings.value.timeFormat)
  const selectedDateFormat = ref(savedSettings.value.dateFormat)
  const desktopNotifications = ref(savedSettings.value.allowDesktopNotifications)
  const isDesktopNotificationsEnabled = ref(
    typeof window.Notification !== 'undefined' && window.Notification.permission !== 'denied',
  )

  const isMobile = computed(() => isMobileView())
  const themeList = computed(() => savedSettings.value.themeList)
  const mobileThemeList = computed(() => savedSettings.value.mobileThemeList)
  const languageList = computed(() => savedSettings.value.languageList)
  const allowChangeDateFormat = computed(() => savedSettings.value.userSelectsDateFormat)
  const dateFormats = computed(() => {
    localeGeneration.value
    return getDateFormatsForSelector(savedSettings.value.dateFormatList)
  })
  const refreshIntervals = computed(() => {
    localeGeneration.value
    return getRefreshIntervalOptions()
  })
  const showThemeSelector = computed(() => !isMobile.value && themeList.value.length > 1)
  const showUISwitcher = computed(() => !isMobile.value && savedSettings.value.showUISwitcher)
  const desktopClientChanged = computed(
    () => showUISwitcher.value && selectedDesktopClient.value !== savedSettings.value.desktopClientPreference,
  )
  const showMobileThemeSelector = computed(() => isMobile.value && mobileThemeList.value.length > 1)
  const showLanguageSelector = computed(() => languageList.value.length > 0)
  const showDesktopNotifications = computed(() => typeof window.Notification !== 'undefined')
  const isSaving = computed(() => updateSettingsMutation.isPending.value)

  watch(desktopNotifications, (checked) => {
    if (!checked || typeof window.Notification === 'undefined') {
      return
    }

    if (window.Notification.permission !== 'default') {
      return
    }

    void window.Notification.requestPermission().then((permission) => {
      if (permission === 'denied') {
        desktopNotifications.value = false
        isDesktopNotificationsEnabled.value = false
      }
    })
  })

  function revert(): void {
    const saved = savedSettings.value

    selectedTheme.value = saved.theme
    selectedDesktopClient.value = saved.desktopClientPreference
    selectedMobileTheme.value = saved.mobileTheme
    selectedLanguage.value = saved.language
    autoRefreshInterval.value = resolveRefreshIntervalMinutes(
      saved.autoRefreshIntervalMinutes,
      refreshIntervals.value,
    )
    timeFormat.value = saved.timeFormat
    selectedDateFormat.value = saved.dateFormat
    desktopNotifications.value = saved.allowDesktopNotifications
    isDesktopNotificationsEnabled.value =
      typeof window.Notification !== 'undefined' && window.Notification.permission !== 'denied'
  }

  function hasUnsavedChanges(): boolean {
    const saved = savedSettings.value

    return (
      selectedTheme.value !== saved.theme ||
      desktopClientChanged.value ||
      selectedMobileTheme.value !== saved.mobileTheme ||
      selectedLanguage.value !== saved.language ||
      autoRefreshInterval.value !==
        resolveRefreshIntervalMinutes(saved.autoRefreshIntervalMinutes, refreshIntervals.value) ||
      timeFormat.value !== saved.timeFormat ||
      selectedDateFormat.value !== saved.dateFormat ||
      desktopNotifications.value !== saved.allowDesktopNotifications
    )
  }

  function onShow(): void {
    revert()
  }

  function shouldReloadThemeAfterSave(parameters: {
    Theme: string
    MobileTheme: string
  }): boolean {
    const saved = savedSettings.value

    if (isMobile.value) {
      return parameters.MobileTheme !== saved.mobileTheme
    }

    return parameters.Theme !== saved.theme
  }

  function hasLanguageChanged(parameters: { Language: string }): boolean {
    return parameters.Language !== savedSettings.value.language
  }

  async function save(): Promise<void> {
    if (!hasUnsavedChanges()) {
      return
    }

    const parameters = {
      Theme: selectedTheme.value,
      MobileTheme: selectedMobileTheme.value,
      TimeFormat: timeFormat.value,
      AutoRefreshIntervalMinutes: autoRefreshInterval.value,
      AllowDesktopNotifications: desktopNotifications.value,
      Language: selectedLanguage.value,
      ...(desktopClientChanged.value ? { DesktopClientPreference: selectedDesktopClient.value } : {}),
      ...(allowChangeDateFormat.value ? { DateFormat: selectedDateFormat.value } : {}),
    }

    const languageChanged = hasLanguageChanged(parameters)
    const themeChanged = shouldReloadThemeAfterSave(parameters)

    try {
      await updateSettingsMutation.mutateAsync(parameters)

      updateCoreBootstrapSettings({
        theme: parameters.Theme,
        desktopClientPreference: parameters.DesktopClientPreference,
        mobileTheme: parameters.MobileTheme,
        language: parameters.Language,
        timeFormat: parameters.TimeFormat,
        autoRefreshIntervalMinutes: parameters.AutoRefreshIntervalMinutes,
        allowDesktopNotifications: parameters.AllowDesktopNotifications,
        ...(parameters.DateFormat !== undefined ? { dateFormat: parameters.DateFormat } : {}),
      })

      if (parameters.DesktopClientPreference !== undefined) {
        const { hash, pathname, search } = window.location
        const settingsHash = hash.replace(/^#\//, '#')
        window.history.replaceState(window.history.state, '', pathname + search + settingsHash)
        window.location.reload()
        return
      }

      if (languageChanged) {
        await reloadApplicationLocale(parameters.Language)
        revert()
      } else if (themeChanged) {
        applyDocumentTheme()
      }

      showReport(t('COREWEBCLIENT/REPORT_SETTINGS_UPDATE_SUCCESS'))
    } catch {
      // Error already shown by API wrapper.
    }
  }

  useSettingsTabLifecycle(COMMON_SETTINGS_TAB_NAME, {
    hasUnsavedChanges,
    revert,
    onShow,
  })

  return {
    selectedTheme,
    selectedDesktopClient,
    selectedMobileTheme,
    selectedLanguage,
    autoRefreshInterval,
    timeFormat,
    selectedDateFormat,
    desktopNotifications,
    isDesktopNotificationsEnabled,
    themeList,
    mobileThemeList,
    languageList,
    dateFormats,
    refreshIntervals,
    allowChangeDateFormat,
    showThemeSelector,
    showUISwitcher,
    showMobileThemeSelector,
    showLanguageSelector,
    showDesktopNotifications,
    isSaving,
    save,
  }
}
