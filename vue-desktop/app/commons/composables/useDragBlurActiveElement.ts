import { onMounted, onUnmounted } from 'vue'

/**
 * Registers a document-level `dragstart` listener that blurs the currently
 * focused element if it is an input, textarea, or contenteditable element.
 *
 * This prevents text selection and other input interactions from interfering
 * with drag operations (contacts, files, messages, etc.).
 */
export function useDragBlurActiveElement(): void {
  function onDragStart(): void {
    const activeEl = document.activeElement

    if (!(activeEl instanceof HTMLElement)) {
      return
    }

    if (
      activeEl instanceof HTMLInputElement ||
      activeEl instanceof HTMLTextAreaElement ||
      activeEl.isContentEditable
    ) {
      activeEl.blur()
    }
  }

  onMounted(() => {
    document.addEventListener('dragstart', onDragStart)
  })

  onUnmounted(() => {
    document.removeEventListener('dragstart', onDragStart)
  })
}
