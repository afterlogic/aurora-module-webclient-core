<script setup lang="ts">
import { t } from '@/commons/i18n/i18n'

import { useChangePasswordPopup } from '../../composables/useChangePasswordPopup'

const props = defineProps<{
  accountId: number
  hasOldPassword: boolean
}>()

defineOptions({
  name: 'ChangePasswordPopup',
})

const {
  currentPassword,
  newPassword,
  confirmPassword,
  isSaving,
  cancelPopup,
  changePassword,
} = useChangePasswordPopup(props)
</script>

<template>
  <span class="popup_heading">
    {{ t('CHANGEPASSWORDWEBCLIENT/HEADING_CHANGE_PASSWORD_POPUP') }}
  </span>

  <div class="fields">
    <div class="fieldset">
      <div v-if="hasOldPassword" class="row">
        <span class="label">{{ t('CHANGEPASSWORDWEBCLIENT/LABEL_CURRENT_PASSWORD') }}</span>
        <input
          v-model="currentPassword"
          class="value input"
          autocomplete="new-password"
          type="password"
          spellcheck="false"
          maxlength="255"
        />
      </div>
      <div class="row">
        <span class="label">{{ t('CHANGEPASSWORDWEBCLIENT/LABEL_NEW_PASSWORD') }}</span>
        <input
          v-model="newPassword"
          class="value input"
          autocomplete="new-password"
          type="password"
          spellcheck="false"
          maxlength="255"
        />
      </div>
      <div class="row">
        <span class="label">{{ t('CHANGEPASSWORDWEBCLIENT/LABEL_CONFIRM_NEW_PASSWORD') }}</span>
        <input
          v-model="confirmPassword"
          class="value input"
          autocomplete="new-password"
          type="password"
          spellcheck="false"
          maxlength="255"
        />
      </div>
    </div>
    <div class="buttons">
      <span v-if="!isSaving" class="button" @click="changePassword()">
        {{ t('COREWEBCLIENT/ACTION_SAVE') }}
      </span>
      <span v-else class="button">
        {{ t('COREWEBCLIENT/ACTION_SAVE_IN_PROGRESS') }}
      </span>
      <span v-if="!isSaving" class="button secondary_button" @click="cancelPopup">
        {{ t('COREWEBCLIENT/ACTION_CANCEL') }}
      </span>
    </div>
  </div>
</template>
