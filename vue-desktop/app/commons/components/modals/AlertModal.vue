<script setup lang="ts">
import { onMounted } from 'vue'

import { t } from '@/commons/i18n/i18n'
import { useModalInstance } from '@/commons/composables/useModalInstance'

const props = withDefaults(
  defineProps<{
    message: string
    heading?: string
    okText?: string
  }>(),
  {
    heading: '',
    okText: '',
  },
)

const { resolve, registerEnterHandler } = useModalInstance()

const okLabel = props.okText || t('COREWEBCLIENT/ACTION_OK')

function close(): void {
  resolve()
}

onMounted(() => {
  registerEnterHandler(close)
})
</script>

<template>
  <span v-if="heading" class="popup_heading">{{ heading }}</span>
  <span class="text" v-html="message"></span>
  <div class="buttons">
    <span class="button success" @click="close">{{ okLabel }}</span>
  </div>
</template>
