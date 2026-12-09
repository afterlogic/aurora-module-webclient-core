import type { Directive, DirectiveBinding } from 'vue'

/**
 * Ports CalendarWebclient `ko.bindingHandlers.fade`.
 * Adds `.fadeout` on the parent, inserts a sibling `.faded` gradient span,
 * and updates that gradient when the bound color changes.
 */
export type FadeColorDirectiveValue = string | null | undefined

interface FadeColorElementState {
  fadedEl: HTMLSpanElement
  parentEl: HTMLElement | null
}

const elementStateMap = new WeakMap<HTMLElement, FadeColorElementState>()

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  let normalized = hex.trim()
  const shorthand = /^#?([a-f\d])([a-f\d])([a-f\d])$/i

  normalized = normalized.replace(shorthand, (_match, r: string, g: string, b: string) => {
    return `${r}${r}${g}${g}${b}${b}`
  })

  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(normalized)

  const red = result?.[1]
  const green = result?.[2]
  const blue = result?.[3]

  if (red === undefined || green === undefined || blue === undefined) {
    return null
  }

  return {
    r: parseInt(red, 16),
    g: parseInt(green, 16),
    b: parseInt(blue, 16),
  }
}

function isRtlDocument(): boolean {
  return document.documentElement.classList.contains('rtl') || document.documentElement.dir === 'rtl'
}

/** Mirrors legacy `colorIt` in CalendarWebclient `koBindings.fade`. */
function applyFadedGradient(fadedEl: HTMLSpanElement, color: string): void {
  if (color === '') {
    return
  }

  const rgbParts = hexToRgb(color)

  if (!rgbParts) {
    return
  }

  const rgb = `rgba(${rgbParts.r},${rgbParts.g},${rgbParts.b}`

  fadedEl.style.filter =
    `progid:DXImageTransform.Microsoft.gradient(startColorstr='${color}', endColorstr='${color}',GradientType=1 )`

  if (isRtlDocument()) {
    // Legacy assignment chain (each overwrites backgroundImage).
    fadedEl.style.backgroundImage =
      `-webkit-gradient(linear, left top, right top, color-stop(0%,${rgb},1)), color-stop(100%,${rgb},0)))`
    fadedEl.style.backgroundImage =
      `-moz-linear-gradient(left, ${rgb},1)0%, ${rgb},0)100%)`
    fadedEl.style.backgroundImage =
      `-webkit-linear-gradient(left, ${rgb}1)0%,${rgb},0)100%)`
    fadedEl.style.backgroundImage =
      `-o-linear-gradient(left, ${rgb},1)0%, ${rgb},0)100%)`
    fadedEl.style.backgroundImage =
      `-ms-linear-gradient(left, ${rgb},1)0%, ${rgb},0)100%)`
    fadedEl.style.backgroundImage =
      `linear-gradient(left, ${rgb},1)0%, ${rgb},0)100%)`
    return
  }

  fadedEl.style.backgroundImage =
    `-webkit-gradient(linear, left top, right top, color-stop(0%,${rgb},0)), color-stop(100%,${rgb},1)))`
  fadedEl.style.backgroundImage =
    `-moz-linear-gradient(left, ${rgb},0)0%, ${rgb},1)100%)`
  fadedEl.style.backgroundImage =
    `-webkit-linear-gradient(left, ${rgb},0)0%,${rgb},1)100%)`
  fadedEl.style.backgroundImage =
    `-o-linear-gradient(left, ${rgb},0)0%, ${rgb},1)100%)`
  fadedEl.style.backgroundImage =
    `-ms-linear-gradient(left, ${rgb},0)0%, ${rgb},1)100%)`
  fadedEl.style.backgroundImage =
    `linear-gradient(left, ${rgb},0)0%, ${rgb},1)100%)`
}

function ensureState(el: HTMLElement): FadeColorElementState {
  const existing = elementStateMap.get(el)

  if (existing) {
    return existing
  }

  const parentEl = el.parentElement
  parentEl?.classList.add('fadeout')

  const fadedEl = document.createElement('span')
  fadedEl.className = 'faded'
  el.after(fadedEl)

  const state: FadeColorElementState = { fadedEl, parentEl }
  elementStateMap.set(el, state)
  return state
}

function updateFromBinding(
  el: HTMLElement,
  binding: DirectiveBinding<FadeColorDirectiveValue>,
): void {
  const state = ensureState(el)
  const color = typeof binding.value === 'string' ? binding.value : ''
  applyFadedGradient(state.fadedEl, color)
}

export const fadeColorDirective: Directive<HTMLElement, FadeColorDirectiveValue> = {
  mounted(el, binding) {
    updateFromBinding(el, binding)
  },
  updated(el, binding) {
    if (binding.value === binding.oldValue) {
      return
    }

    updateFromBinding(el, binding)
  },
  unmounted(el) {
    const state = elementStateMap.get(el)

    if (!state) {
      return
    }

    state.fadedEl.remove()
    state.parentEl?.classList.remove('fadeout')
    elementStateMap.delete(el)
  },
}
