import { ref, watch, type Ref } from 'vue'

import type { FileViewItem } from '@/commons/types/fileViewItem'

function getFileViewItemKey(item: FileViewItem): string {
  return item.hash || item.id
}

function preserveExpandState(target: FileViewItem, source: FileViewItem | undefined): void {
  if (!source) {
    return
  }

  target.subFiles = source.subFiles
  target.subFilesExpanded = source.subFilesExpanded
  target.expandLoaded = source.expandLoaded
  target.expandLoading = source.expandLoading
}

export function useFileViewItemsState(
  sourceItems: Ref<FileViewItem[]>,
): Ref<FileViewItem[]> {
  const fileViewItems = ref<FileViewItem[]>([])

  watch(
    sourceItems,
    (nextSourceItems) => {
      const previousByKey = new Map(
        fileViewItems.value.map((item) => [getFileViewItemKey(item), item]),
      )

      fileViewItems.value = nextSourceItems.map((item) => {
        const key = getFileViewItemKey(item)
        const previous = previousByKey.get(key)

        if (!previous) {
          return { ...item }
        }

        const merged = { ...item }
        preserveExpandState(merged, previous)

        return merged
      })
    },
    { immediate: true, deep: true },
  )

  return fileViewItems
}

export function useFileViewItemState(
  sourceItem: Ref<FileViewItem> | (() => FileViewItem),
): Ref<FileViewItem> {
  const fileViewItem = ref<FileViewItem>(
    typeof sourceItem === 'function' ? sourceItem() : sourceItem.value,
  )

  watch(
    sourceItem,
    (nextItem) => {
      const previous = fileViewItem.value
      const merged = { ...nextItem }
      preserveExpandState(merged, previous)
      fileViewItem.value = merged
    },
    { deep: true },
  )

  return fileViewItem
}
