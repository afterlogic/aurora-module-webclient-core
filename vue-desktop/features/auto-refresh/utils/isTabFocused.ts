import { ref } from 'vue'

export const tabFocused = ref(typeof document !== 'undefined' ? document.hasFocus() : true)

function bindTabFocusListeners(): void {
  if (typeof window === 'undefined') {
    return
  }

  window.addEventListener('focus', () => {
    tabFocused.value = true
  })

  window.addEventListener('blur', () => {
    tabFocused.value = false
  })
}

bindTabFocusListeners()

export function isTabFocused(): boolean {
  return tabFocused.value
}
