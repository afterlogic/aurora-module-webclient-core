<script setup lang="ts">
import { computed } from 'vue'

import { t } from '@/commons/i18n/i18n'
import { getSettingsTabSections } from '@/features/settings/utils/settingsTabSectionsRegistry'

import { useCommonSettingsForm } from '../../composables/useCommonSettingsForm'
import { TimeFormat } from '../../utils/timeFormat'

const {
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
} = useCommonSettingsForm()

const sections = computed(() => getSettingsTabSections('common'))
</script>

<template>
  <div class="panel_top">
    <h2 class="settings_heading">
      {{ t('COREWEBCLIENT/HEADING_COMMON_SETTINGS') }}
    </h2>
  </div>
  <div class="panel_center">
    <div class="fields">
      <div class="fieldset">
        <div v-if="showThemeSelector" class="row">
          <span class="label">{{ t('COREWEBCLIENT/LABEL_THEME') }}</span>
          <select v-model="selectedTheme" class="value input">
            <option v-for="theme in themeList" :key="theme" :value="theme">
              {{ theme }}
            </option>
          </select>
        </div>
        <div v-if="showUISwitcher" class="row">
          <label for="desktop-ui" class="label">{{ t('COREWEBCLIENT/LABEL_DESKTOP_UI', undefined, 'Desktop interface') }}</label>
          <select id="desktop-ui" v-model="selectedDesktopClient" class="value input">
            <option value="vue">{{ t('COREWEBCLIENT/LABEL_MODERN_UI', undefined, 'Modern UI') }}</option>
            <option value="legacy">{{ t('COREWEBCLIENT/LABEL_LEGACY_UI', undefined, 'Legacy UI') }}</option>
            <option value="inherit">{{ t('COREWEBCLIENT/LABEL_SYSTEM_SETTING', undefined, 'System setting') }}</option>
          </select>
        </div>
        <div v-if="showMobileThemeSelector" class="row">
          <span class="label">{{ t('COREWEBCLIENT/LABEL_MOBILE_THEME') }}</span>
          <select v-model="selectedMobileTheme" class="value input">
            <option v-for="theme in mobileThemeList" :key="theme" :value="theme">
              {{ theme }}
            </option>
          </select>
        </div>
        <div v-if="showLanguageSelector" class="row">
          <span class="label">{{ t('COREWEBCLIENT/LABEL_LANGUAGE') }}</span>
          <select v-model="selectedLanguage" class="value input">
            <option
              v-for="language in languageList"
              :key="language.value"
              :value="language.value"
            >
              {{ language.name }}
            </option>
          </select>
        </div>
        <div class="row">
          <span class="label">{{ t('COREWEBCLIENT/LABEL_REFRESH_EVERY') }}</span>
          <select v-model.number="autoRefreshInterval" class="value input">
            <option
              v-for="interval in refreshIntervals"
              :key="interval.value"
              :value="interval.value"
            >
              {{ interval.name }}
            </option>
          </select>
        </div>
        <div class="row">
          <span class="label">{{ t('COREWEBCLIENT/LABEL_TIME_FORMAT') }}</span>
          <span class="value">
            <label class="custom_radio" :class="{ checked: timeFormat === TimeFormat.F12 }">
              <span class="icon"></span>
              <input
                v-model="timeFormat"
                type="radio"
                id="timeformat_12"
                :value="TimeFormat.F12"
              />
            </label>{{ ' ' }}<label for="timeformat_12">{{ t('COREWEBCLIENT/LABEL_TIME_FORMAT_12') }}</label>{{ ' ' }}<label class="custom_radio" :class="{ checked: timeFormat === TimeFormat.F24 }">
              <span class="icon"></span>
              <input
                v-model="timeFormat"
                type="radio"
                id="timeformat_24"
                :value="TimeFormat.F24"
              />
            </label>{{ ' ' }}<label for="timeformat_24">{{ t('COREWEBCLIENT/LABEL_TIME_FORMAT_24') }}</label>
          </span>
        </div>
        <div v-if="allowChangeDateFormat" class="row">
          <span class="label">{{ t('COREWEBCLIENT/LABEL_DATEFORMAT') }}</span>
          <select v-model="selectedDateFormat" class="value input">
            <option
              v-for="dateFormat in dateFormats"
              :key="dateFormat.value"
              :value="dateFormat.value"
            >
              {{ dateFormat.name }}
            </option>
          </select>
        </div>
        <div v-if="showDesktopNotifications" class="row">
          <span class="value offset" :class="{ disabled: !isDesktopNotificationsEnabled }">
            <label class="custom_checkbox" :class="{ checked: desktopNotifications }">
              <span class="icon"></span>
              <input
                id="desktopNotifications"
                v-model="desktopNotifications"
                type="checkbox"
                :disabled="!isDesktopNotificationsEnabled"
              />
            </label>{{ ' ' }}<label for="desktopNotifications">
              {{ t('COREWEBCLIENT/LABEL_ENABLE_NOTIFICATION') }}
            </label>
          </span>
        </div>
        <div
          v-if="showDesktopNotifications && !isDesktopNotificationsEnabled"
          class="hint row"
        >
          <span class="value offset">{{ t('COREWEBCLIENT/INFO_NOTIFICATION_DISABLED') }}</span>
        </div>
      </div>
      <component
        v-for="(section, index) in sections"
        :is="section.component"
        :key="`common-section-${index}`"
      />
      <div class="buttons">
        <span v-if="!isSaving" class="button" @click="save()">
          <span>{{ t('COREWEBCLIENT/ACTION_SAVE') }}</span>
        </span>
        <span v-else class="button">
          <span>{{ t('COREWEBCLIENT/ACTION_SAVE_IN_PROGRESS') }}</span>
        </span>
      </div>
    </div>
  </div>
</template>
