<script setup lang="ts">
import { onMounted, ref } from 'vue'

import {
  appTooltipState,
  registerAppTooltipElement,
} from '@/commons/composables/useAppTooltip'

const rootRef = ref<HTMLElement | null>(null)

onMounted(() => {
  registerAppTooltipElement(rootRef.value)
})
</script>

<template>
  <Teleport to="body">
    <span
      ref="rootRef"
      class="custom_tooltip"
      :class="{ visible: appTooltipState.visible }"
      :style="{
        top: `${appTooltipState.top}px`,
        left: appTooltipState.left === null ? 'auto' : `${appTooltipState.left}px`,
        right: appTooltipState.right === null ? 'auto' : `${appTooltipState.right}px`,
      }"
    >
      <span
        v-show="appTooltipState.arrowOnTop"
        class="custom_tooltip_arrow top"
        :style="{ marginLeft: `${appTooltipState.arrowMarginLeft}px` }"
      ></span>
      <span class="custom_tooltip_text">{{ appTooltipState.text }}</span>
      <span
        v-show="!appTooltipState.arrowOnTop"
        class="custom_tooltip_arrow bottom_arrow"
        :style="{ marginLeft: `${appTooltipState.arrowMarginLeft}px` }"
      ></span>
    </span>
  </Teleport>
</template>
