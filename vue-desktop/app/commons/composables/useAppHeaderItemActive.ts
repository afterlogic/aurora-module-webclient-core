import { computed, type Ref } from 'vue'
import { useRoute } from 'vue-router'

import type { AppHeaderItemState } from '@/commons/store/appHeader.store'
import { isPublicMode } from '@/commons/utils/publicMode'

function normalizeHash(path: string, hash: string): string {
  if (hash !== '') {
    return hash.startsWith('#') ? hash : `#${hash}`
  }

  return `#${path.replace(/^\//, '')}`
}

export function useAppHeaderItemActive(item: Ref<AppHeaderItemState | undefined>) {
  const publicMode = isPublicMode()
  const route = publicMode ? null : useRoute()

  const currentHash = computed(() => {
    if (route == null) {
      return ''
    }

    return normalizeHash(route.path, route.hash)
  })

  const isCurrent = computed(() => {
    const headerItem = item.value

    if (!headerItem) {
      return false
    }

    if (publicMode) {
      return true
    }

    const excluded = headerItem.excludedHashes.some((excludedHash) =>
      currentHash.value.startsWith(excludedHash),
    )

    if (excluded) {
      return false
    }

    const baseHash = headerItem.hash
    const matchesHash =
      currentHash.value === baseHash || currentHash.value.startsWith(`${baseHash}/`)

    return matchesHash
  })

  const linkHref = computed(() => {
    if (isCurrent.value || publicMode) {
      return 'javascript: void(0);'
    }

    return item.value?.hash ?? '#'
  })

  return {
    isCurrent,
    linkHref,
    currentHash,
  }
}
