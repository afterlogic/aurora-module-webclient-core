import { nextTick, reactive } from 'vue'

const SHOW_DELAY_MS = 100
const HIDE_DELAY_MS = 10
const ARROW_MARGIN_LEFT = 16
const ARROW_BORDER_WIDTH = 6
const REGION_MARGIN_HORIZONTAL = 6
const LEFT_SHIFT = REGION_MARGIN_HORIZONTAL + ARROW_MARGIN_LEFT + ARROW_BORDER_WIDTH

export interface AppTooltipState {
  visible: boolean
  text: string
  top: number
  left: number | null
  right: number | null
  arrowOnTop: boolean
  arrowMarginLeft: number
}

export const appTooltipState = reactive<AppTooltipState>({
  visible: false,
  text: '',
  top: 0,
  left: 0,
  right: null,
  arrowOnTop: true,
  arrowMarginLeft: ARROW_MARGIN_LEFT,
})

let showTimer = -1
let hideTimer = -1
let positionTimer = -1
let tooltipElement: HTMLElement | null = null
let alignElement: HTMLElement | null = null
let positionToken = 0

function clearShowTimer(): void {
  if (showTimer !== -1) {
    window.clearTimeout(showTimer)
    showTimer = -1
  }
}

function clearHideTimer(): void {
  if (hideTimer !== -1) {
    window.clearTimeout(hideTimer)
    hideTimer = -1
  }
}

function clearPositionTimer(): void {
  if (positionTimer !== -1) {
    window.clearTimeout(positionTimer)
    positionTimer = -1
  }
}

function hideTooltip(): void {
  clearShowTimer()
  clearPositionTimer()
  positionToken += 1
  appTooltipState.visible = false
  alignElement = null
}

function positionTooltip(element: HTMLElement): void {
  const tooltip = tooltipElement

  if (!tooltip) {
    return
  }

  const rect = element.getBoundingClientRect()
  const style = window.getComputedStyle(element)
  const paddingLeft = Number.parseInt(style.paddingLeft, 10) || 0
  const itemWidth = element.offsetWidth
  const itemHalfWidth = itemWidth < 70 ? itemWidth / 2 : itemWidth / 4
  const topBelow = rect.bottom
  const left = rect.left + paddingLeft + itemHalfWidth - LEFT_SHIFT

  appTooltipState.top = topBelow
  appTooltipState.left = left
  appTooltipState.right = null
  appTooltipState.arrowOnTop = true
  appTooltipState.arrowMarginLeft = ARROW_MARGIN_LEFT

  const tooltipHeight = tooltip.offsetHeight
  const arrowHeight = ARROW_BORDER_WIDTH * 2

  if (window.innerHeight < tooltipHeight + topBelow) {
    appTooltipState.arrowOnTop = false
    appTooltipState.top = Math.max(0, rect.top - tooltipHeight - arrowHeight)
  }

  // offsetWidth is reliable with width: max-content even when the previous frame
  // had right:0 (width:auto alone can stretch a fixed element across the viewport).
  if (window.innerWidth < tooltip.offsetWidth + left) {
    appTooltipState.left = null
    appTooltipState.right = 0

    void nextTick(() => {
      if (!alignElement || !appTooltipState.visible || appTooltipState.right === null) {
        return
      }

      const tooltipRect = tooltip.getBoundingClientRect()
      const arrowLeft =
        itemHalfWidth + rect.left - tooltipRect.left - ARROW_BORDER_WIDTH

      appTooltipState.arrowMarginLeft = arrowLeft
    })
  }
}

function showTooltip(text: string, element: HTMLElement): void {
  if (!text) {
    return
  }

  clearHideTimer()
  clearPositionTimer()

  const token = ++positionToken
  appTooltipState.text = text
  alignElement = element
  // Reset to a left-anchored position before layout so overflow checks never
  // read a stretched right-aligned box from the previous show.
  appTooltipState.left = 0
  appTooltipState.right = null
  appTooltipState.arrowOnTop = true
  appTooltipState.arrowMarginLeft = ARROW_MARGIN_LEFT
  appTooltipState.visible = true

  // Match legacy CustomTooltip: paint text first, then position after layout.
  // Measuring in the same turn as reactive style updates races with Vue's DOM flush.
  void nextTick(() => {
    if (token !== positionToken || !alignElement || !appTooltipState.visible) {
      return
    }

    positionTooltip(alignElement)

    // Legacy uses setTimeout(1) for the overflow/right-edge pass after left is painted.
    positionTimer = window.setTimeout(() => {
      positionTimer = -1

      if (token !== positionToken || !alignElement || !appTooltipState.visible) {
        return
      }

      positionTooltip(alignElement)
    }, 1)
  })
}

export function registerAppTooltipElement(element: HTMLElement | null): void {
  tooltipElement = element
}

export function scheduleTooltipShow(text: string, element: HTMLElement): void {
  if (!text || element.classList.contains('expand')) {
    return
  }

  clearHideTimer()
  clearShowTimer()

  showTimer = window.setTimeout(() => {
    showTimer = -1

    if (element.classList.contains('expand')) {
      return
    }

    showTooltip(text, element)
  }, SHOW_DELAY_MS)
}

export function scheduleTooltipHide(): void {
  clearHideTimer()
  clearShowTimer()
  clearPositionTimer()

  hideTimer = window.setTimeout(() => {
    hideTimer = -1
    hideTooltip()
  }, HIDE_DELAY_MS)
}

export function hideTooltipImmediately(): void {
  clearHideTimer()
  clearShowTimer()
  clearPositionTimer()
  hideTooltip()
}

export function hideTooltipIfAlignedTo(element: HTMLElement): void {
  if (alignElement === element) {
    hideTooltipImmediately()
  }
}

export function useAppTooltip() {
  return {
    state: appTooltipState,
    registerAppTooltipElement,
    scheduleTooltipShow,
    scheduleTooltipHide,
    hideTooltipImmediately,
  }
}
