/**
 * Legacy parity: Utils.draggableItems() in CoreWebclient/js/utils/Common.js
 * Uses classes distinct from the draggable helper in legacy theme stylesheets.
 */
export function createDraggableItemsGhost(label: string): HTMLElement {
  const preview = document.createElement('div')
  preview.className = 'aurora-drag-preview'

  const content = document.createElement('div')
  content.className = 'aurora-drag-preview-content'

  const countText = document.createElement('span')
  countText.className = 'aurora-drag-preview-count'
  countText.textContent = label

  content.appendChild(countText)
  preview.appendChild(content)

  return preview
}

/** Legacy: jQuery UI draggable cursorAt { top: 0, left: 0 } */
export function positionDraggableItemsGhostAtCursor(
  ghost: HTMLElement,
  clientX: number,
  clientY: number,
): void {
  ghost.style.setProperty('--drag-preview-x', `${clientX}px`)
  ghost.style.setProperty('--drag-preview-y', `${clientY}px`)
}

export function removeDraggableItemsGhost(ghost: HTMLElement | null): void {
  if (ghost?.parentNode) {
    ghost.parentNode.removeChild(ghost)
  }
}

/**
 * Legacy parity: Utils.uiDropHelperAnim() in CoreWebclient/js/utils/Common.js
 * Animates the drag helper toward `.animGoal` on the drop target.
 */
export function uiDropHelperAnim(dropTarget: HTMLElement, helper: HTMLElement): Animation | undefined {
  const animGoal = dropTarget.querySelector<HTMLElement>('.animGoal') ?? dropTarget
  const position = animGoal.getBoundingClientRect()
  const targetLeft = Math.round(position.left + (position.width > 0 ? position.width / 2 : 0))
  const targetTop = Math.round(position.top + (position.height > 0 ? position.height / 2 : 0))

  const content = helper.querySelector<HTMLElement>('.aurora-drag-preview-content')

  if (!content) {
    removeDraggableItemsGhost(helper)
    return
  }

  const animation = content.animate(
    {
      left: `${targetLeft}px`,
      top: `${targetTop}px`,
      fontSize: '0px',
      opacity: '0',
    },
    {
      duration: 800,
      easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
      fill: 'forwards',
    },
  )

  animation.onfinish = animation.oncancel = () => {
    removeDraggableItemsGhost(helper)
  }

  return animation
}
