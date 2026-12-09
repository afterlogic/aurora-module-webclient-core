<script setup lang="ts">
import { ref, toRef } from 'vue'

import { useSplitPanels, type UseSplitPanelsOptions } from '@/commons/composables/useSplitPanels'

const props = withDefaults(
  defineProps<{
    storagePrefix: string
    sizes?: number[]
    minSize?: number
    direction?: 'horizontal' | 'vertical'
    containerClass?: string
    panelsClass?: string | string[] | Record<string, boolean>
    expandSecondPaneWidth?: boolean
    expandThirdPaneWidth?: boolean
  }>(),
  {
    sizes: () => [20, 80],
    minSize: 200,
    direction: 'horizontal',
    containerClass: 'panels',
    panelsClass: '',
    expandSecondPaneWidth: false,
    expandThirdPaneWidth: false,
  },
)

const panelsRef = ref<HTMLElement | null>(null)
const expandSecondPaneWidthRef = toRef(props, 'expandSecondPaneWidth')
const expandThirdPaneWidthRef = toRef(props, 'expandThirdPaneWidth')

const splitOptions: UseSplitPanelsOptions = {
  storagePrefix: props.storagePrefix,
  sizes: props.sizes,
  minSize: props.minSize,
  direction: props.direction,
  expandSecondPaneWidth: expandSecondPaneWidthRef,
  expandThirdPaneWidth: expandThirdPaneWidthRef,
}

useSplitPanels(panelsRef, splitOptions)
</script>

<template>
  <div ref="panelsRef" :class="[containerClass, panelsClass]">
    <slot name="panel-1" />
    <slot name="panel-2" />
    <slot name="panel-3" />
  </div>
</template>
