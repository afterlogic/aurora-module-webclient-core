<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'left' | 'center' | 'viewer'
    panelClass?: string | string[] | Record<string, boolean>
    contentClass?: string | string[] | Record<string, boolean>
  }>(),
  {
    variant: 'left',
    panelClass: '',
    contentClass: '',
  },
)
</script>

<template>
  <div
    class="panel"
    :class="[
      {
        left_panel: variant === 'left',
        center_panel: variant === 'center',
        item_viewer: variant === 'viewer',
      },
      panelClass,
    ]"
  >
    <div class="panel_content" :class="contentClass">
      <slot />
    </div>
  </div>
</template>
