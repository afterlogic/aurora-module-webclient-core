import { nextTick, onUnmounted, watch, type Ref } from 'vue'

const NATIVE_FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

const LEGACY_BUTTON_SELECTOR = '.button:not(.disabled)'

function isVisible(element: HTMLElement): boolean {
  if (typeof element.checkVisibility === 'function') {
    return element.checkVisibility()
  }

  return element.getClientRects().length > 0
}

function ensureLegacyButtonTabindex(container: HTMLElement): void {
  container.querySelectorAll<HTMLElement>(LEGACY_BUTTON_SELECTOR).forEach((element) => {
    if (element.hasAttribute('tabindex')) {
      return
    }

    element.dataset.focusTrapTabindex = 'added'
    element.setAttribute('tabindex', '0')
  })
}

function cleanupLegacyButtonTabindex(container: HTMLElement): void {
  container.querySelectorAll<HTMLElement>('[data-focus-trap-tabindex="added"]').forEach((element) => {
    element.removeAttribute('tabindex')
    delete element.dataset.focusTrapTabindex
  })
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  ensureLegacyButtonTabindex(container)

  const elements = new Set<HTMLElement>([
    ...container.querySelectorAll<HTMLElement>(NATIVE_FOCUSABLE_SELECTOR),
    ...container.querySelectorAll<HTMLElement>(LEGACY_BUTTON_SELECTOR),
  ])

  return [...elements].filter(isVisible)
}

function focusInitialElement(container: HTMLElement): void {
  const focusable = getFocusableElements(container)
  if (focusable.length > 0) {
    focusable[0]?.focus()
    return
  }

  if (!container.hasAttribute('tabindex')) {
    container.dataset.focusTrapTabindex = 'added'
    container.setAttribute('tabindex', '-1')
  }

  container.focus()
}

export function useFocusTrap(
  containerRef: Ref<HTMLElement | null | undefined>,
  enabled: Ref<boolean>,
): void {
  let isListening = false
  let restoreFocusTarget: HTMLElement | null = null

  function onKeyDown(event: KeyboardEvent): void {
    if (event.key !== 'Tab') {
      return
    }

    const container = containerRef.value
    if (!container) {
      return
    }

    const focusable = getFocusableElements(container)
    if (focusable.length === 0) {
      event.preventDefault()
      container.focus()
      return
    }

    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const activeElement = document.activeElement as HTMLElement | null

    if (event.shiftKey) {
      if (!activeElement || activeElement === first || !container.contains(activeElement)) {
        event.preventDefault()
        last?.focus()
      }
      return
    }

    if (!activeElement || activeElement === last || !container.contains(activeElement)) {
      event.preventDefault()
      first?.focus()
    }
  }

  function startListening(): void {
    if (isListening) {
      return
    }

    isListening = true
    document.addEventListener('keydown', onKeyDown, true)
  }

  function stopListening(): void {
    if (!isListening) {
      return
    }

    isListening = false
    document.removeEventListener('keydown', onKeyDown, true)
  }

  async function activate(): Promise<void> {
    await nextTick()

    const container = containerRef.value
    if (!container || !enabled.value) {
      return
    }

    restoreFocusTarget = document.activeElement as HTMLElement | null
    focusInitialElement(container)
    startListening()
  }

  function suspend(): void {
    stopListening()

    const container = containerRef.value
    if (container) {
      cleanupLegacyButtonTabindex(container)
    }
  }

  function deactivate(): void {
    suspend()
    restoreFocusTarget?.focus?.()
    restoreFocusTarget = null
  }

  watch(
    enabled,
    (isEnabled, wasEnabled) => {
      if (isEnabled && !wasEnabled) {
        void activate()
        return
      }

      if (!isEnabled && wasEnabled) {
        suspend()
      }
    },
    { flush: 'post' },
  )

  onUnmounted(() => {
    deactivate()
  })
}
