<script setup lang="ts">
import { computed, toRef } from 'vue'

import { useAppHeaderItemActive } from '@/commons/composables/useAppHeaderItemActive'
import { useAppHeaderStore } from '@/commons/store/appHeader.store'
import type { AppHeaderItemState } from '@/commons/store/appHeader.store'
import { resolveAppHeaderLinkText } from '@/commons/utils/resolveAppHeaderLinkText'

import AppHeaderUnseenBadge from './AppHeaderUnseenBadge.vue'

const props = defineProps<{
  item: AppHeaderItemState
}>()

const headerStore = useAppHeaderStore()
const itemRef = toRef(props, 'item')
const { isCurrent, linkHref } = useAppHeaderItemActive(itemRef)

const linkText = computed(() => resolveAppHeaderLinkText(props.item))

// Read from the store so badge stays reactive when unseenCount is patched in place.
const unseenCount = computed(
  () => headerStore.items[props.item.moduleId]?.unseenCount ?? props.item.unseenCount,
)

// Same store-sourced read for legacy `recivedAnim` tab flash.
const recivedAnim = computed(
  () => headerStore.items[props.item.moduleId]?.recivedAnim ?? props.item.recivedAnim,
)

function onContextMenu(event: MouseEvent): void {
  const handler =
    headerStore.items[props.item.moduleId]?.onContextMenu ?? props.item.onContextMenu

  if (!handler) {
    return
  }

  event.preventDefault()
  handler(event)
}
</script>

<template>
  <span
    class="item"
    :class="[item.className, { current: isCurrent, recivedAnim: recivedAnim }]"
    :data-test-id="'nav-' + item.className"
  >
    <span class="helper">{{ linkText }}</span>
    <a class="link" :href="linkHref" @contextmenu="onContextMenu">
      <span class="icon"></span>
      <span class="text">{{ linkText }}</span>
      <AppHeaderUnseenBadge
        :count="unseenCount"
        :is-current="isCurrent"
      />
    </a>
  </span>
</template>
