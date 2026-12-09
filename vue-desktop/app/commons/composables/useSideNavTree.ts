import { computed, ref, type Ref } from 'vue'

import type { SideNavItem } from './sideNav.types'

export interface UseSideNavTreeOptions {
  items: Ref<SideNavItem[]>
  selectedId?: Ref<string | null>
  defaultExpandedIds?: string[]
}

export function useSideNavTree(options: UseSideNavTreeOptions) {
  const expandedIds = ref(new Set(options.defaultExpandedIds ?? []))

  const selectedId = options.selectedId ?? ref<string | null>(null)

  const selectedItem = computed(() => findItemById(options.items.value, selectedId.value))

  function isExpanded(itemId: string): boolean {
    return expandedIds.value.has(itemId)
  }

  function toggleExpand(itemId: string): void {
    const next = new Set(expandedIds.value)

    if (next.has(itemId)) {
      next.delete(itemId)
    } else {
      next.add(itemId)
    }

    expandedIds.value = next
  }

  function select(itemId: string): void {
    selectedId.value = itemId
  }

  return {
    expandedIds,
    selectedId,
    selectedItem,
    isExpanded,
    toggleExpand,
    select,
  }
}

function findItemById(items: SideNavItem[], itemId: string | null): SideNavItem | null {
  if (!itemId) {
    return null
  }

  for (const item of items) {
    if (item.id === itemId) {
      return item
    }

    if (item.children?.length) {
      const nested = findItemById(item.children, itemId)

      if (nested) {
        return nested
      }
    }
  }

  return null
}
