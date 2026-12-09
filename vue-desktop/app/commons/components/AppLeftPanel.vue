<script setup lang="ts">
import AppPanel from './AppPanel.vue'
import AppScrollArea from './AppScrollArea.vue'

withDefaults(
  defineProps<{
    leftPanelClass?: string | string[] | Record<string, boolean>
    middleBarClass?: string | string[] | Record<string, boolean>
    scrollClass?: string | string[] | Record<string, boolean>
  }>(),
  {
    leftPanelClass: '',
    middleBarClass: '',
    scrollClass: '',
  },
)
</script>

<template>
  <AppPanel variant="left" :panel-class="leftPanelClass">
    <slot name="actions" />
    <slot name="before-list" />
    <div class="middle_bar" :class="middleBarClass">
      <AppScrollArea :scroll-class="scrollClass">
        <slot name="list" />
      </AppScrollArea>
      <slot name="bottom" />
    </div>
    <slot name="overlays" />
  </AppPanel>
</template>
