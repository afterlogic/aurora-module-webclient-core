<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'

import { useModalStore } from '@/commons/store/modal.store'

const store = useModalStore()

const stack = computed(() => store.stack)

function onKeyUp(event: KeyboardEvent): void {
  if (stack.value.length === 0) {
    return
  }

  if (event.key === 'Escape') {
    store.handleEscape()
    return
  }

  if (event.key === 'Enter' || event.key === ' ') {
    const target = event.target as HTMLElement | null
    if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.isContentEditable) {
      return
    }

    event.preventDefault()
    store.handleEnter()
  }
}

onMounted(() => {
  document.addEventListener('keyup', onKeyUp)
})

onUnmounted(() => {
  document.removeEventListener('keyup', onKeyUp)
})
</script>

<template></template>