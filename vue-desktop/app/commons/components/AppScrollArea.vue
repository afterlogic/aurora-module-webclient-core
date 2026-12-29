<script setup lang="ts">
import {
  computed,
  ref,
} from 'vue'

import { useCustomScrollbar } from '@/commons/composables/useCustomScrollbar'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    scrollClass?: string | string[] | Record<string, boolean>
    innerClass?: string | string[] | Record<string, boolean>
    alwaysShowScrollbar?: boolean
  }>(),
  {
    scrollClass: '',
    innerClass: '',
  },
)

const innerRef = ref<HTMLElement | null>(null)
const trackRef = ref<HTMLElement | null>(null)

const {
  isScrollable,
  thumbHeightPercent,
  thumbOffsetPx,
  isDragging,
  isHovering,
  scrollToTop,
  scrollToBottom,
  scrollTo,
  onMouseEnter,
  onMouseLeave,
  onThumbMouseDown,
} = useCustomScrollbar(innerRef, trackRef)

const scrollbarClass = computed(() => ({
  'customscroll-scrollbar': true,
  'customscroll-scrollbar-vertical': true,
  'customscroll-scrollbar-shown': props.alwaysShowScrollbar || isDragging.value || isHovering.value,
}))

defineExpose({
  scrollToTop,
  scrollToBottom,
  scrollTo,
})
</script>

<template>
  <div
    class="panel_center scroll-wrap"
    :class="scrollClass"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
  >
    <div
      ref="innerRef"
      class="scroll-inner scroll-inner--no-native-scrollbar"
      :class="innerClass"
    >
      <slot />
    </div>
    <div
      v-show="isScrollable"
      ref="trackRef"
      :class="scrollbarClass"
    >
      <div
        :style="{
          height: thumbHeightPercent + '%',
          transform: 'translateY(' + thumbOffsetPx + 'px)',
        }"
        @mousedown.prevent="onThumbMouseDown"
      />
    </div>
  </div>
</template>
