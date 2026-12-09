<script setup lang="ts">
import AppPanel from './AppPanel.vue'

withDefaults(
  defineProps<{
    viewerPanelClass?: string | string[] | Record<string, boolean>
    contentClass?: string | string[] | Record<string, boolean>
    middleBarClass?: string | string[] | Record<string, boolean>
  }>(),
  {
    viewerPanelClass: '',
    contentClass: '',
    middleBarClass: '',
  },
)
</script>

<template>
  <AppPanel variant="viewer" :panel-class="viewerPanelClass" :content-class="contentClass" data-test-id="mail-message-view">
    <div class="middle_bar" :class="middleBarClass">
      <slot />
    </div>
  </AppPanel>
</template>
