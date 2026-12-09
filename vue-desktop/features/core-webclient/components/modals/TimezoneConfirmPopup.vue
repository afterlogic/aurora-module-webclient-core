<script setup lang="ts">
import { t } from '@/commons/i18n/i18n'
import { useModalInstance } from '@/commons/composables/useModalInstance'

defineProps<{
  message: string
  switchLabel: string
}>()

const { resolve } = useModalInstance()

function keepTimezone(): void {
  resolve('keep')
}

function switchTimezone(): void {
  resolve('switch')
}
</script>

<template>
  <span class="text" v-html="message"></span>
  <div class="buttons">
    <span class="button success" data-test-id="timezone-confirm-switch" @click="switchTimezone">{{
      switchLabel
    }}</span>
    <span
      class="button secondary_button"
      data-test-id="timezone-confirm-keep"
      @click="keepTimezone"
      >{{ t('COREWEBCLIENT/ACTION_CLOSE') }}</span
    >
  </div>
</template>
