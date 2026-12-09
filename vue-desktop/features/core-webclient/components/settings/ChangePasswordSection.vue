<script setup lang="ts">
import { t } from '@/commons/i18n/i18n'

import { useChangePasswordSection } from '../../composables/useChangePasswordSection'

const { showChangePasswordButton, changePasswordHintText, openChangePasswordPopup } =
  useChangePasswordSection()
</script>

<template>
  <div v-if="showChangePasswordButton" class="fieldset">
    <div class="row">
      <b class="value">{{ t('CHANGEPASSWORDWEBCLIENT/HEADING_SETTINGS_TAB') }}</b>
    </div>
    <div class="row hint">
      <span class="value">{{ changePasswordHintText }}</span>
    </div>
    <div class="buttons" style="text-align: left">
      <span class="button" @click="openChangePasswordPopup()">
        <span>{{ t('COREWEBCLIENT/ACTION_CHANGE_PASSWORD') }}</span>
      </span>
    </div>
  </div>
</template>
