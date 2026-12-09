import { ref, watch, type MaybeRefOrGetter, toValue } from 'vue'

import type { UploadingProgress } from '@/api/ajax'

function syncUploadingProgress(
  progress: UploadingProgress,
  target: {
    total: { value: number }
    loaded: { value: number }
    percentage: { value: number }
  },
): void {
  target.total.value = progress.getTotal()
  target.loaded.value = progress.getLoaded()
  target.percentage.value = progress.getPercentage()
}

export function useUploadingProgress(
  progress: MaybeRefOrGetter<UploadingProgress | null | undefined>,
) {
  const total = ref(0)
  const loaded = ref(0)
  const percentage = ref(0)

  watch(
    () => toValue(progress),
    (instance, _previous, onCleanup) => {
      if (!instance) {
        total.value = 0
        loaded.value = 0
        percentage.value = 0
        return
      }

      syncUploadingProgress(instance, { total, loaded, percentage })

      const onProgress = () => {
        syncUploadingProgress(instance, { total, loaded, percentage })
      }

      instance.addEventListener('progress', onProgress)
      onCleanup(() => {
        instance.removeEventListener('progress', onProgress)
      })
    },
    { immediate: true },
  )

  return {
    total,
    loaded,
    percentage,
  }
}
