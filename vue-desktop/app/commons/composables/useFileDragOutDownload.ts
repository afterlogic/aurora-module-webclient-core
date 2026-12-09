import { computed, type MaybeRefOrGetter, toValue } from 'vue'

import { generateTransferDownloadUrl } from '@/commons/utils/transferDownloadUrl'

export interface FileDragOutDownloadSource {
  fileName: MaybeRefOrGetter<string>
  mimeType: MaybeRefOrGetter<string>
  downloadUrl: MaybeRefOrGetter<string>
  enabled?: MaybeRefOrGetter<boolean>
}

/**
 * Enables dragging a file item out of the webmail UI to download it.
 * Legacy: CAbstractFileModel.prototype.eventDragStart
 */
export function useFileDragOutDownload(source: FileDragOutDownloadSource) {
  const allowDragOut = computed(() => {
    if (toValue(source.enabled) === false) {
      return false
    }

    return toValue(source.downloadUrl) !== ''
  })

  function onDragStart(event: DragEvent): void {
    if (!allowDragOut.value) {
      return
    }

    const dataTransfer = event.dataTransfer

    if (!dataTransfer?.setData) {
      return
    }

    dataTransfer.setData(
      'DownloadURL',
      generateTransferDownloadUrl(
        toValue(source.mimeType),
        toValue(source.fileName),
        toValue(source.downloadUrl),
      ),
    )
  }

  return {
    allowDragOut,
    onDragStart,
  }
}
