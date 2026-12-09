<script setup lang="ts">
import { storeToRefs } from 'pinia'

import ModalRenderer from '@/commons/components/modals/ModalRenderer.vue'
import { useModalStore } from '@/commons/store/modal.store'

const { stack } = storeToRefs(useModalStore())
</script>

<template>
  <ModalRenderer
    v-for="entry in stack"
    :key="entry.id"
    :entry="entry"
  />
</template>
