<script setup lang="ts">
import { onMounted } from 'vue'

import { t } from '@/commons/i18n/i18n'
import { useModalInstance } from '@/commons/composables/useModalInstance'
import { ModalDismissedError } from '@/commons/store/modal.types'

const props = withDefaults(
  defineProps<{
    message: string
    heading?: string
    okText?: string
    cancelText?: string
  }>(),
  {
    heading: '',
    okText: '',
    cancelText: '',
  },
)

const { resolve, reject, registerEnterHandler } = useModalInstance()

const okLabel = props.okText || t('COREWEBCLIENT/ACTION_OK')
const cancelLabel = props.cancelText || t('COREWEBCLIENT/ACTION_CANCEL')

function confirm(): void {
  resolve()
}

function cancel(): void {
  reject(new ModalDismissedError())
}

onMounted(() => {
  registerEnterHandler(confirm)
})
</script>

<template>
  <span v-if="heading" class="popup_heading">{{ heading }}</span>
  <span class="text" v-html="message"></span>
  <div class="buttons">
    <span
      id="selenium_confirm_ok_button"
      class="button success"
      data-test-id="confirm-ok"
      @click="confirm"
    >{{ okLabel }}</span>
    <span class="button secondary_button" data-test-id="confirm-cancel" @click="cancel">{{ cancelLabel }}</span>
  </div>
</template>
