/**
 * Mirrors legacy Utils.isTextFieldFocused (CoreWebclient Common.js).
 * Used to suppress global hotkeys while typing in inputs/editors.
 */
export function isTextFieldFocused(): boolean {
  const element = document.activeElement

  if (!element) {
    return false
  }

  const tagName = element.tagName
  const tagType = element instanceof HTMLInputElement ? element.type.toLowerCase() : null
  const contentEditable = element instanceof HTMLElement ? element.contentEditable : null

  return (
    (tagName === 'INPUT' &&
      (tagType === 'text' ||
        tagType === 'password' ||
        tagType === 'email' ||
        tagType === 'search')) ||
    tagName === 'TEXTAREA' ||
    tagName === 'IFRAME' ||
    contentEditable === 'true'
  )
}
