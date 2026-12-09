<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  count: number
  isCurrent: boolean
}>()

const displayCount = computed(() => {
  if (props.count > 99) {
    return '99+'
  }

  return String(props.count)
})

const sizeClass = computed(() => {
  if (props.count > 99) {
    return 'three'
  }

  if (props.count > 9) {
    return 'two'
  }

  return 'one'
})

// Legacy: visible: !isCurrent() && unseenCount() > 0
const isVisible = computed(() => !props.isCurrent && props.count > 0)
</script>

<template>
  <span
    v-show="isVisible"
    class="unseen"
    :class="sizeClass"
  >{{ displayCount }}</span>
</template>
