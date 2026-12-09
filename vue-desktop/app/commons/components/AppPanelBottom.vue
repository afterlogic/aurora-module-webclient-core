<script setup lang="ts">
withDefaults(
  defineProps<{
    bottomClass?: string | string[] | Record<string, boolean>
  }>(),
  {
    bottomClass: '',
  },
)
</script>

<template>
  <div class="panel_bottom" :class="bottomClass">
    <slot />
  </div>
</template>
