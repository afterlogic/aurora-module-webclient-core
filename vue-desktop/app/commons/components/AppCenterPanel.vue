<script setup lang="ts">
import AppPanel from './AppPanel.vue'

withDefaults(
  defineProps<{
    centerPanelClass?: string | string[] | Record<string, boolean>
    contentClass?: string | string[] | Record<string, boolean>
    middleBarClass?: string | string[] | Record<string, boolean>
  }>(),
  {
    centerPanelClass: '',
    contentClass: '',
    middleBarClass: '',
  },
)
</script>

<template>
  <AppPanel variant="center" :panel-class="centerPanelClass" :content-class="contentClass">
    <slot name="toolbar" />
    <div class="middle_bar" :class="middleBarClass">
      <slot />
    </div>
  </AppPanel>
</template>
