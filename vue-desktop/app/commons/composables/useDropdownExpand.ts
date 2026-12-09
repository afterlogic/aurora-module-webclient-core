import { onUnmounted, ref, watch, type Ref } from 'vue'

type CloseFn = () => void

/**
 * Shared open-dropdown registry (legacy `click.dropdown` namespace analogue).
 * Opening one dropdown closes every other registered dropdown.
 */
const openClosers = new Set<CloseFn>()

function closeOtherDropdowns(except: CloseFn): void {
  for (const close of [...openClosers]) {
    if (close !== except) {
      close()
    }
  }
}

function attachDocumentClickOutside(options: {
  rootRef: Ref<HTMLElement | null>
  onOutside: () => void
  isStillOpen: () => boolean
}): {
  detach: () => void
} {
  let documentClickListener: ((event: MouseEvent) => void) | null = null
  let attachTimer: ReturnType<typeof setTimeout> | null = null

  // Attach after the opening click finishes (legacy `_.defer`).
  attachTimer = window.setTimeout(() => {
    attachTimer = null

    if (!options.isStillOpen()) {
      return
    }

    documentClickListener = (event: MouseEvent) => {
      const root = options.rootRef.value
      const target = event.target

      if (!(target instanceof Node) || !root || root.contains(target)) {
        return
      }

      options.onOutside()
    }

    document.addEventListener('click', documentClickListener)
  }, 0)

  return {
    detach(): void {
      if (attachTimer !== null) {
        clearTimeout(attachTimer)
        attachTimer = null
      }

      if (documentClickListener) {
        document.removeEventListener('click', documentClickListener)
        documentClickListener = null
      }
    },
  }
}

export type UseDropdownExpandOptions = {
  disabled?: Ref<boolean> | (() => boolean)
}

/**
 * Expand/collapse for legacy-style toolbar dropdowns:
 * - mutual exclusion via shared registry
 * - click-outside closes the open dropdown
 */
export function useDropdownExpand(options: UseDropdownExpandOptions = {}) {
  const isExpanded = ref(false)
  const rootRef = ref<HTMLElement | null>(null)

  let documentOutside: { detach: () => void } | null = null

  function isDisabled(): boolean {
    const disabled = options.disabled
    if (!disabled) {
      return false
    }

    return typeof disabled === 'function' ? disabled() : disabled.value
  }

  function detachDocumentClickListener(): void {
    documentOutside?.detach()
    documentOutside = null
  }

  function setExpanded(value: boolean): void {
    if (value && isDisabled()) {
      return
    }

    if (!value) {
      if (!isExpanded.value) {
        return
      }

      isExpanded.value = false
      openClosers.delete(close)
      detachDocumentClickListener()
      return
    }

    if (isExpanded.value) {
      return
    }

    closeOtherDropdowns(close)
    openClosers.add(close)
    isExpanded.value = true

    documentOutside = attachDocumentClickOutside({
      rootRef,
      onOutside: () => setExpanded(false),
      isStillOpen: () => isExpanded.value,
    })
  }

  function close(): void {
    setExpanded(false)
  }

  function toggleExpanded(): void {
    setExpanded(!isExpanded.value)
  }

  onUnmounted(() => {
    openClosers.delete(close)
    detachDocumentClickListener()
  })

  return {
    isExpanded,
    rootRef,
    setExpanded,
    toggleExpanded,
    close,
  }
}

export type UseDropdownOutsideCloseOptions = {
  isOpen: Ref<boolean>
  rootRef: Ref<HTMLElement | null>
  onClose: () => void
}

/**
 * Bind an externally controlled open dropdown into the shared registry
 * (click-outside + mutual exclusion with useDropdownExpand).
 */
export function useDropdownOutsideClose(options: UseDropdownOutsideCloseOptions): void {
  let documentOutside: { detach: () => void } | null = null

  function detach(): void {
    openClosers.delete(closeFromRegistry)
    documentOutside?.detach()
    documentOutside = null
  }

  function closeFromRegistry(): void {
    const wasOpen = options.isOpen.value
    detach()

    if (wasOpen) {
      options.onClose()
    }
  }

  function attach(): void {
    detach()
    closeOtherDropdowns(closeFromRegistry)
    openClosers.add(closeFromRegistry)

    documentOutside = attachDocumentClickOutside({
      rootRef: options.rootRef,
      onOutside: closeFromRegistry,
      isStillOpen: () => options.isOpen.value,
    })
  }

  watch(
    () => options.isOpen.value,
    (open) => {
      if (open) {
        attach()
      } else {
        detach()
      }
    },
    { flush: 'sync' },
  )

  onUnmounted(() => {
    detach()
  })
}
