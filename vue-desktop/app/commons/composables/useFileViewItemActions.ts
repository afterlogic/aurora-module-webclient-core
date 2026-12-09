import { computed, type Ref } from 'vue'

import {
  getFileViewCollapseLabel,
  downloadFileViewUrl,
  getFileViewActionLabel,
  openFileViewUrl,
} from '@/commons/utils/fileViewActionHandlers'
import { getFileViewImportHandler } from '@/commons/utils/fileViewImportRegistry'
import {
  getFileViewExpandProvider,
} from '@/commons/utils/fileViewExpandRegistry'
import {
  getFileViewFirstAction,
  getFileViewSecondAction,
} from '@/commons/utils/fileViewActionOrder'
import { applyFileViewExpandProviders } from '@/commons/utils/fileViewExpandRegistry'
import { parseFileViewItems } from '@/commons/utils/parseFileViewItem'

import type { FileViewActionId, FileViewItem } from '../types/fileViewItem'

export function useFileViewItemActions(file: Ref<FileViewItem>) {
  const orderedActions = computed<FileViewActionId[]>(() => file.value.actions.order)

  const firstAction = computed(() => getFileViewFirstAction(orderedActions.value))
  const secondAction = computed(() => getFileViewSecondAction(orderedActions.value))
  const iconAction = computed(() => file.value.iconAction)

  const itemClasses = computed(() => ({
    success: !file.value.uploadError,
    fail: file.value.uploadError,
    incomplete: file.value.visibleProgress || file.value.downloading,
  }))

  const showButtons = computed(
    () =>
      file.value.allowActions &&
      file.value.uploaded &&
      !file.value.uploadError &&
      file.value.statusText === '' &&
      !file.value.downloading &&
      !file.value.visibleProgress,
  )

  function getActionLabel(action: FileViewActionId | ''): string {
    if (action === 'expand' && file.value.subFilesExpanded) {
      return getFileViewCollapseLabel()
    }

    if (action === 'expand') {
      return getFileViewActionLabel(action, file.value.expandLoading, file.value)
    }

    return getFileViewActionLabel(action, false, file.value)
  }

  function executeAction(action: FileViewActionId | ''): void {
    if (action === '') {
      return
    }

    if (action === 'expand') {
      void toggleExpand()
      return
    }

    if (action === 'view') {
      openFileViewUrl(file.value.actions.view)
      return
    }

    if (action === 'download') {
      downloadFileViewUrl(file.value.actions.download, file.value.extension === 'eml')
      return
    }

    if (action === 'import') {
      const handler = getFileViewImportHandler(file.value)

      if (handler) {
        void handler.execute(file.value)
      }
    }
  }

  async function toggleExpand(): Promise<void> {
    if (file.value.expandLoading) {
      return
    }

    if (file.value.subFilesExpanded) {
      file.value.subFilesExpanded = false
      return
    }

    const provider = getFileViewExpandProvider(file.value)

    if (!provider) {
      file.value.subFilesExpanded = true
      return
    }

    if (!file.value.expandLoaded) {
      file.value.expandLoading = true

      try {
        const subFiles = await provider.expand(file.value)

        for (const subFile of subFiles) {
          applyFileViewExpandProviders(subFile)
        }

        file.value.subFiles = subFiles
        file.value.expandLoaded = true
      } finally {
        file.value.expandLoading = false
      }
    }

    file.value.subFilesExpanded = true
  }

  return {
    firstAction,
    secondAction,
    iconAction,
    itemClasses,
    showButtons,
    getActionLabel,
    executeAction,
  }
}

export function createFileViewItemsFromRaw(raw: unknown): FileViewItem[] {
  const items = parseFileViewItems(raw)

  for (const item of items) {
    applyFileViewExpandProviders(item)
  }

  return items
}
