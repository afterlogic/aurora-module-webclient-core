import { onUnmounted, type Ref } from 'vue'

const GRID_SIZE = 20

function getTranslateValues(el: HTMLElement): { x: number; y: number } {
  const style = el.style.transform || ''
  const match = style.match(
    /translate\(\s*(-?\d+(?:\.\d+)?)px,\s*(-?\d+(?:\.\d+)?)px\s*\)/,
  )
  const x = match?.[1]
  const y = match?.[2]

  if (x !== undefined && y !== undefined) {
    return { x: parseFloat(x), y: parseFloat(y) }
  }
  return { x: 0, y: 0 }
}

function isInteractiveElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false
  }
  const tagName = target.tagName.toLowerCase()
  if (['input', 'textarea', 'select', 'button'].includes(tagName)) {
    return true
  }
  return (
    target.closest(
      '.close, .button, .buttons, input, textarea, select, button, a',
    ) !== null
  )
}

export function useDraggablePopup(panelRef: Ref<HTMLElement | null>) {
  let isDragging = false
  let startX = 0
  let startY = 0
  let initialTranslateX = 0
  let initialTranslateY = 0

  function onMouseDown(e: MouseEvent) {
    if (e.button !== 0) {
      return
    }
    if (isInteractiveElement(e.target as EventTarget)) {
      return
    }

    const panel = panelRef.value
    if (!panel) {
      return
    }

    isDragging = true
    startX = e.clientX
    startY = e.clientY

    const translate = getTranslateValues(panel)
    initialTranslateX = translate.x
    initialTranslateY = translate.y

    panel.style.cursor = 'move'
    panel.style.userSelect = 'none'

    e.preventDefault()
  }

  function onMouseMove(e: MouseEvent) {
    if (!isDragging) {
      return
    }

    const panel = panelRef.value
    if (!panel) {
      return
    }

    let deltaX = e.clientX - startX
    let deltaY = e.clientY - startY

    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0
    const ctrlOrCmdUsed = isMac ? e.metaKey : e.ctrlKey

    if (ctrlOrCmdUsed) {
      deltaX = Math.round(deltaX / GRID_SIZE) * GRID_SIZE
      deltaY = Math.round(deltaY / GRID_SIZE) * GRID_SIZE
    }

    const newX = initialTranslateX + deltaX
    const newY = initialTranslateY + deltaY

    panel.style.transform = `translate(${newX}px, ${newY}px)`
  }

  function onMouseUp() {
    if (!isDragging) {
      return
    }

    isDragging = false
    const panel = panelRef.value
    if (panel) {
      panel.style.cursor = ''
      panel.style.userSelect = ''
    }
  }

  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('mouseup', onMouseUp)

  onUnmounted(() => {
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup', onMouseUp)
  })

  return {
    onPanelMouseDown: onMouseDown,
  }
}
