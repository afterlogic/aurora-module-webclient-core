<script setup lang="ts">
withDefaults(
  defineProps<{
    titleClass?: string | string[] | Record<string, boolean>
  }>(),
  {
    titleClass: '',
  },
)
</script>

<template>
  <span class="section_title" :class="titleClass">
    <span v-if="$slots.control" class="control">
      <slot name="control" />
    </span>
    <slot />
  </span>
</template>
