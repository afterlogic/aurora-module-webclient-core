import { ref, watch, type MaybeRefOrGetter, toValue } from 'vue'

import { resolveWebclientActionUrl } from '@/commons/utils/resolveWebclientActionUrl'
import { thumbQueue } from '@/commons/utils/thumbQueue'

export interface UseFileThumbnailOptions {
  thumbnailUrl: MaybeRefOrGetter<string>
  isLink?: MaybeRefOrGetter<boolean>
  thumbnailExternalUrl?: MaybeRefOrGetter<string>
  linked?: MaybeRefOrGetter<boolean>
}

export function useFileThumbnail(options: UseFileThumbnailOptions) {
  const thumbnailSrc = ref('')
  const thumbnailLoaded = ref(false)
  let thumbUrlInQueue = ''

  function resetThumbnail(): void {
    thumbnailSrc.value = ''
    thumbUrlInQueue = ''
    thumbnailLoaded.value = false
  }

  function enqueueThumbnail(baseUrl: string): void {
    resetThumbnail()

    if (baseUrl === '') {
      return
    }

    const externalUrl = toValue(options.thumbnailExternalUrl) ?? ''
    const isLink = toValue(options.isLink) ?? false
    const linked = toValue(options.linked) ?? false

    if (externalUrl !== '') {
      thumbnailSrc.value = resolveWebclientActionUrl(externalUrl)
      return
    }

    if (isLink) {
      return
    }

    if (linked) {
      return
    }

    thumbUrlInQueue = `${baseUrl}/${Math.random()}`

    thumbQueue(thumbUrlInQueue, (src) => {
      thumbnailSrc.value = resolveWebclientActionUrl(src)
    })
  }

  function onThumbnailLoad(): void {
    if (thumbUrlInQueue !== '' && !thumbnailLoaded.value) {
      thumbnailLoaded.value = true
      thumbQueue(thumbUrlInQueue)
    }
  }

  watch(
    () => toValue(options.thumbnailUrl),
    (url) => enqueueThumbnail(url),
    { immediate: true },
  )

  return {
    thumbnailSrc,
    onThumbnailLoad,
  }
}
