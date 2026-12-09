import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export interface AppNewItemState {
  id: string
  title: string
  className: string
  order: number
  column: number
  visible: boolean
  handler: () => void
}

export type AppNewItemRegistration = Pick<AppNewItemState, 'id' | 'title' | 'handler'> &
  Partial<Pick<AppNewItemState, 'className' | 'order' | 'column' | 'visible'>>

function createDefaultItem(registration: AppNewItemRegistration): AppNewItemState {
  return {
    id: registration.id,
    title: registration.title,
    className: registration.className ?? registration.id,
    order: registration.order ?? 0,
    column: registration.column ?? 1,
    visible: registration.visible ?? true,
    handler: registration.handler,
  }
}

function compareItems(left: AppNewItemState, right: AppNewItemState): number {
  if (left.column !== right.column) {
    return left.column - right.column
  }

  return left.order - right.order
}

export const useAppNewItemStore = defineStore('appNewItem', () => {
  const items = ref<Record<string, AppNewItemState>>({})

  const sortedItems = computed(() =>
    Object.values(items.value)
      .filter((item) => item.visible)
      .sort(compareItems),
  )

  const hasNewItems = computed(() => sortedItems.value.length > 0)

  const columns = computed(() => {
    const columnSet = new Set(sortedItems.value.map((item) => item.column))

    return [...columnSet].sort((left, right) => left - right)
  })

  function itemsByColumn(column: number): AppNewItemState[] {
    return sortedItems.value.filter((item) => item.column === column)
  }

  function registerItem(registration: AppNewItemRegistration): void {
    items.value[registration.id] = createDefaultItem(registration)
  }

  function unregisterItem(id: string): void {
    const next = { ...items.value }
    delete next[id]
    items.value = next
  }

  return {
    items,
    sortedItems,
    hasNewItems,
    columns,
    itemsByColumn,
    registerItem,
    unregisterItem,
  }
})
