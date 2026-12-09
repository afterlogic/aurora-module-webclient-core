import type { Directive, DirectiveBinding } from 'vue'

import { t } from '@/commons/i18n/i18n'
import {
  hideTooltipIfAlignedTo,
  hideTooltipImmediately,
  scheduleTooltipHide,
  scheduleTooltipShow,
} from '@/commons/composables/useAppTooltip'

export type TooltipDirectiveValue = string | undefined | (() => string)

interface TooltipElementState {
  text: string
  onMouseEnter: () => void
  onMouseLeave: () => void
  onClick: () => void
  onDropdownMouseEnter: () => void
  onDropdownMouseLeave: () => void
  dropdownElement: HTMLElement | null
}

const elementStateMap = new WeakMap<HTMLElement, TooltipElementState>()

function isI18nKey(value: string): boolean {
  return value.includes('/')
}

function resolveTooltipText(value: TooltipDirectiveValue): string {
  if (!value) {
    return ''
  }

  const resolved = typeof value === 'function' ? value() : value

  if (!resolved) {
    return ''
  }

  return isI18nKey(resolved) ? t(resolved) : resolved
}

function findDropdownElement(element: HTMLElement): HTMLElement | null {
  return element.querySelector('span.dropdown')
}

function bindTooltip(element: HTMLElement, binding: DirectiveBinding<TooltipDirectiveValue>): void {
  const text = resolveTooltipText(binding.value)
  const existingState = elementStateMap.get(element)

  if (existingState) {
    unbindTooltip(element)
  }

  if (!text) {
    return
  }

  const dropdownElement = findDropdownElement(element)
  let isHovering = false

  const onMouseEnter = (): void => {
    isHovering = true
    scheduleTooltipShow(text, element)
  }

  const onMouseLeave = (): void => {
    isHovering = false
    scheduleTooltipHide()
  }

  const onClick = (): void => {
    isHovering = false
    hideTooltipImmediately()
  }

  const onDropdownMouseEnter = (): void => {
    isHovering = false
    hideTooltipImmediately()
  }

  const onDropdownMouseLeave = (): void => {
    if (isHovering) {
      scheduleTooltipShow(text, element)
    }
  }

  element.addEventListener('mouseenter', onMouseEnter)
  element.addEventListener('mouseleave', onMouseLeave)
  element.addEventListener('click', onClick)
  dropdownElement?.addEventListener('mouseenter', onDropdownMouseEnter)
  dropdownElement?.addEventListener('mouseleave', onDropdownMouseLeave)

  elementStateMap.set(element, {
    text,
    onMouseEnter,
    onMouseLeave,
    onClick,
    onDropdownMouseEnter,
    onDropdownMouseLeave,
    dropdownElement,
  })
}

function unbindTooltip(element: HTMLElement): void {
  const state = elementStateMap.get(element)

  if (!state) {
    return
  }

  element.removeEventListener('mouseenter', state.onMouseEnter)
  element.removeEventListener('mouseleave', state.onMouseLeave)
  element.removeEventListener('click', state.onClick)
  state.dropdownElement?.removeEventListener('mouseenter', state.onDropdownMouseEnter)
  state.dropdownElement?.removeEventListener('mouseleave', state.onDropdownMouseLeave)
  elementStateMap.delete(element)
  hideTooltipIfAlignedTo(element)
}

export const tooltipDirective: Directive<HTMLElement, TooltipDirectiveValue> = {
  mounted(element, binding) {
    bindTooltip(element, binding)
  },
  updated(element, binding) {
    bindTooltip(element, binding)
  },
  unmounted(element) {
    unbindTooltip(element)
  },
}
