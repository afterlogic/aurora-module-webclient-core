<script setup lang="ts">
import type { SideNavItem } from '@/commons/composables/sideNav.types'

import AppSideNavListItem from './AppSideNavListItem.vue'

withDefaults(
  defineProps<{
    items?: SideNavItem[]
    listClass?: string | string[] | Record<string, boolean>
    collapsible?: boolean
  }>(),
  {
    items: () => [],
    listClass: '',
    collapsible: false,
  },
)

const emit = defineEmits<{
  select: [item: SideNavItem]
  'toggle-expand': [item: SideNavItem]
}>()
</script>

<template>
  <div class="items_list" :class="[listClass, { collapsible }]">
    <slot name="before" />
    <AppSideNavListItem
      v-for="item in items"
      :key="item.id"
      :item="item"
      :collapsible="collapsible"
      @select="emit('select', $event)"
      @toggle-expand="emit('toggle-expand', $event)"
    >
      <template v-if="$slots.item" #default="slotProps">
        <slot name="item" v-bind="slotProps" />
      </template>
      <template v-if="$slots['item-title']" #title="slotProps">
        <slot name="item-title" v-bind="slotProps" />
      </template>
      <template v-if="$slots['item-counts']" #counts="slotProps">
        <slot name="item-counts" v-bind="slotProps" />
      </template>
    </AppSideNavListItem>
    <slot name="after" />
  </div>
</template>
