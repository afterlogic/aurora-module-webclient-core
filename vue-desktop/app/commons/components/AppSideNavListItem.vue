<script setup lang="ts">
import { computed } from 'vue'

import type { SideNavItem } from '@/commons/composables/sideNav.types'

import AppSideNavListItem from './AppSideNavListItem.vue'

const props = withDefaults(
  defineProps<{
    item: SideNavItem
    collapsible?: boolean
  }>(),
  {
    collapsible: false,
  },
)

const emit = defineEmits<{
  select: [item: SideNavItem]
  'toggle-expand': [item: SideNavItem]
}>()

const isSelectable = computed(() => props.item.selectable !== false)
const hasChildren = computed(() => (props.item.children?.length ?? 0) > 0)
const isAccordion = computed(() => props.collapsible && (props.item.accordion ?? hasChildren.value))

const itemClass = computed(() => {
  const level = props.item.level ?? 0

  return [
    props.item.cssClass,
    level > 0 ? `folder-level${level}` : '',
    {
      canSelect: isSelectable.value,
      canNotSelect: !isSelectable.value,
      selected: props.item.selected,
      accordion: isAccordion.value,
      expanded: props.item.expanded,
      collapsed: isAccordion.value && !props.item.expanded,
    },
  ]
})

function onSelect(event: MouseEvent): void {
  if (!isSelectable.value) {
    return
  }

  event.preventDefault()
  emit('select', props.item)
}

function onToggleExpand(event: MouseEvent): void {
  event.preventDefault()
  event.stopPropagation()
  emit('toggle-expand', props.item)
}
</script>

<template>
  <div :class="['item', itemClass]">
    <component
      :is="isSelectable ? 'a' : 'span'"
      class="title"
      :href="isSelectable ? 'javascript: void(0);' : undefined"
      @click="onSelect"
    >
      <slot name="counts" :item="item">
        <span
          v-if="item.showTotalCount && item.counts?.total !== undefined"
          class="count total"
        >
          {{ item.counts.total }}
        </span>
        <span
          v-if="item.showUnseenCount && item.counts?.unseen"
          class="count unseen"
        >
          {{ item.counts.unseen }}
        </span>
      </slot>
      <span class="name">
        <slot name="title" :item="item">
          <span v-if="item.iconClass" class="icon" :class="item.iconClass"></span>
          <span class="text animGoal">{{ item.label }}</span>
        </slot>
        <span
          v-if="isAccordion"
          class="collapse_handler"
          :class="{ expanded: item.expanded, collapsed: !item.expanded }"
          @click="onToggleExpand"
        ></span>
      </span>
    </component>

    <slot :item="item" />

    <div v-if="hasChildren && (!isAccordion || item.expanded)" class="children">
      <AppSideNavListItem
        v-for="child in item.children"
        :key="child.id"
        :item="child"
        :collapsible="collapsible"
        @select="emit('select', $event)"
        @toggle-expand="emit('toggle-expand', $event)"
      />
    </div>
  </div>
</template>
