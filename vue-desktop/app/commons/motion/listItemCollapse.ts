import type { MotionProps } from 'motion-v'

/** Matches legacy `.items_list .item.deleted` collapse (250ms ease). */
export const LIST_ITEM_COLLAPSE_DURATION_S = 0.25

/** Enough for a single contact row in `.items_list .item` (legacy max-height: 80px). */
export const LIST_ITEM_COLLAPSE_MAX_HEIGHT_PX = 120

export const listItemCollapseMotion = {
  initial: false,
  animate: {
    opacity: 1,
    maxHeight: LIST_ITEM_COLLAPSE_MAX_HEIGHT_PX,
  },
  exit: {
    opacity: 0,
    maxHeight: 0,
    overflow: 'hidden',
  },
  transition: {
    duration: LIST_ITEM_COLLAPSE_DURATION_S,
    ease: 'easeInOut',
  },
} satisfies Pick<MotionProps, 'initial' | 'animate' | 'exit' | 'transition'>
