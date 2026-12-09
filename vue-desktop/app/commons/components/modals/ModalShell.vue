<script setup lang="ts">
import { computed, ref, type Ref } from 'vue'

import { useFocusTrap } from '@/commons/composables/useFocusTrap'

const props = withDefaults(
  defineProps<{
    visible?: boolean
    rootClass?: string | string[] | Record<string, boolean>
    rootTestId?: string
    panelClass?: string | string[] | Record<string, boolean>
    closeOnBackdropClick?: boolean
    showClose?: boolean
    focusTrapActive?: boolean
  }>(),
  {
    visible: false,
    closeOnBackdropClick: false,
    showClose: true,
    focusTrapActive: false,
  },
)

const emit = defineEmits<{
  'backdrop-click': []
  'close-click': []
}>()

const rootRef = ref<HTMLElement | null>(null)

const focusTrapEnabled = computed(
  () => props.focusTrapActive && props.visible,
)

useFocusTrap(rootRef as Ref<HTMLElement | null>, focusTrapEnabled)

const rootClasses = computed(() => {
  const classes: Array<string | Record<string, boolean>> = [{ visible: props.visible }]

  if (props.rootClass) {
    if (Array.isArray(props.rootClass)) {
      classes.push(...props.rootClass)
    } else if (typeof props.rootClass === 'string') {
      classes.push(props.rootClass)
    } else {
      classes.push(props.rootClass)
    }
  }

  return classes
})

function onBackdropClick(): void {
  if (!props.closeOnBackdropClick) {
    return
  }

  emit('backdrop-click')
}
</script>

<template>
  <div
    ref="rootRef"
    class="popup"
    :class="rootClasses"
    :data-test-id="rootTestId"
  >
    <div class="mask" @click="onBackdropClick"></div>
    <div class="popup_panel" :class="panelClass">
      <span v-if="showClose" class="close" @click.stop="emit('close-click')"></span>
      <slot />
    </div>
    <span class="helper"></span>
  </div>
</template>
