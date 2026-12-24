import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  type Ref,
} from 'vue'

export interface UseCustomScrollbarOptions {
  /** Minimum thumb height as a percentage of the track */
  minThumbHeightPercent?: number
  /** Whether the scrollbar should be horizontal instead of vertical */
  horizontal?: boolean
}

export interface UseCustomScrollbarReturn {
  /** Whether the content is currently scrollable */
  isScrollable: Ref<boolean>
  /** The current scroll position in pixels */
  scrollTopPx: Ref<number>
  /** The visible (client) height of the scroll area */
  viewportHeight: Ref<number>
  /** The total scrollable height */
  contentHeight: Ref<number>
  /** Thumb height as a percentage of the track */
  thumbHeightPercent: Ref<number>
  /** Thumb Y offset for transform: translateY() in pixels */
  thumbOffsetPx: Ref<number>
  /** Whether the user is currently dragging the thumb */
  isDragging: Ref<boolean>
  /** Whether the user is hovering over the scroll area */
  isHovering: Ref<boolean>
  /** Scroll to a specific position */
  scrollTo: (position: number) => void
  /** Scroll to top */
  scrollToTop: () => void
  /** Scroll to bottom */
  scrollToBottom: () => void
  /** Manually trigger a metrics recalculation */
  refresh: () => void
  /** Call this on mouseenter of the scroll container */
  onMouseEnter: () => void
  /** Call this on mouseleave of the scroll container */
  onMouseLeave: () => void
  /** Call this on mousedown of the thumb element */
  onThumbMouseDown: (event: MouseEvent) => void
}

const DEFAULT_MIN_THUMB_HEIGHT_PERCENT = 7

export function useCustomScrollbar(
  scrollElementRef: Ref<HTMLElement | null>,
  trackElementRef: Ref<HTMLElement | null>,
  options: UseCustomScrollbarOptions = {},
): UseCustomScrollbarReturn {
  const {
    minThumbHeightPercent = DEFAULT_MIN_THUMB_HEIGHT_PERCENT,
  } = options

  const scrollTopPx = ref(0)
  const viewportHeight = ref(0)
  const contentHeight = ref(0)
  const trackHeight = ref(0)
  const isDragging = ref(false)
  const isHovering = ref(false)

  let dragStartCoord = 0
  let dragStartScrollTop = 0
  let resizeObserver: ResizeObserver | null = null
  let mutationObserver: MutationObserver | null = null
  let metricsFrameId: number | null = null

  const isScrollable = computed(() => {
    return contentHeight.value > viewportHeight.value && contentHeight.value > 0
  })

  const scrollRatio = computed(() => {
    if (!viewportHeight.value || !contentHeight.value || !isScrollable.value) {
      return 0
    }

    return viewportHeight.value / contentHeight.value
  })

  const thumbHeightPercent = computed(() => {
    if (!scrollRatio.value) {
      return 0
    }

    return Math.max(scrollRatio.value * 100, minThumbHeightPercent)
  })

  const thumbTravel = computed(() => trackHeight.value * (1 - thumbHeightPercent.value / 100))

  const thumbOffsetPx = computed(() => {
    const el = scrollElementRef.value

    if (!el || !isScrollable.value) {
      return 0
    }

    const maxScroll = contentHeight.value - viewportHeight.value

    if (maxScroll <= 0) {
      return 0
    }

    const scrollProgress = Math.max(0, Math.min(1, scrollTopPx.value / maxScroll))
    return scrollProgress * thumbTravel.value
  })

  function readMetrics(): void {
    const el = scrollElementRef.value
    trackHeight.value = trackElementRef.value?.clientHeight ?? 0

    if (!el) {
      viewportHeight.value = 0
      contentHeight.value = 0
      scrollTopPx.value = 0

      return
    }

    viewportHeight.value = el.clientHeight
    contentHeight.value = el.scrollHeight

    if (!isDragging.value) {
      scrollTopPx.value = el.scrollTop
    }
  }

  function scheduleMetricsRead(): void {
    if (metricsFrameId !== null) {
      return
    }

    metricsFrameId = requestAnimationFrame(() => {
      metricsFrameId = null
      readMetrics()
    })
  }

  function scrollTo(position: number): void {
    const el = scrollElementRef.value

    if (!el) {
      return
    }

    const maxScroll = Math.max(0, contentHeight.value - viewportHeight.value)
    el.scrollTop = Math.max(0, Math.min(position, maxScroll))
  }

  function scrollToTop(): void {
    scrollTo(0)
  }

  function scrollToBottom(): void {
    const el = scrollElementRef.value

    if (!el) {
      return
    }

    el.scrollTop = el.scrollHeight
  }

  function onScroll(): void {
    if (isDragging.value) {
      return
    }

    const el = scrollElementRef.value

    if (el) {
      scrollTopPx.value = el.scrollTop
    }
  }

  function onMouseEnter(): void {
    isHovering.value = true
  }

  function onMouseLeave(): void {
    if (!isDragging.value) {
      isHovering.value = false
    }
  }

  function onThumbMouseDown(event: MouseEvent): void {
    event.preventDefault()

    isDragging.value = true
    dragStartCoord = event.clientY
    dragStartScrollTop = scrollElementRef.value?.scrollTop ?? 0

    document.addEventListener('mousemove', onDocumentMouseMove)
    document.addEventListener('mouseup', onDocumentMouseUp)
  }

  function onDocumentMouseMove(event: MouseEvent): void {
    const el = scrollElementRef.value

    if (!isDragging.value || !el) {
      return
    }

    const maxScroll = contentHeight.value - viewportHeight.value

    if (maxScroll <= 0 || thumbTravel.value <= 0) {
      return
    }

    const pixelsPerCoordinate = maxScroll / thumbTravel.value
    const deltaCoord = event.clientY - dragStartCoord
    const newScrollTop = Math.max(
      0,
      Math.min(dragStartScrollTop + deltaCoord * pixelsPerCoordinate, maxScroll),
    )

    el.scrollTop = newScrollTop
    scrollTopPx.value = el.scrollTop
  }

  function onDocumentMouseUp(): void {
    if (!isDragging.value) {
      return
    }

    isDragging.value = false
    document.removeEventListener('mousemove', onDocumentMouseMove)
    document.removeEventListener('mouseup', onDocumentMouseUp)

    // Sync scroll position after drag ends
    scheduleMetricsRead()
  }

  function setupObservers(): void {
    const el = scrollElementRef.value

    if (!el) {
      return
    }

    // ResizeObserver — container resize
    resizeObserver = new ResizeObserver(() => {
      scheduleMetricsRead()
    })

    resizeObserver.observe(el)
    if (trackElementRef.value) {
      resizeObserver.observe(trackElementRef.value)
    }

    // MutationObserver — content changes (dom nodes added/removed)
    mutationObserver = new MutationObserver(() => {
      scheduleMetricsRead()
    })

    mutationObserver.observe(el, {
      childList: true,
      subtree: true,
    })

    // Scroll event
    el.addEventListener('scroll', onScroll, { passive: true })
  }

  function teardownObservers(): void {
    const el = scrollElementRef.value

    if (el) {
      el.removeEventListener('scroll', onScroll)
    }

    if (resizeObserver) {
      resizeObserver.disconnect()
      resizeObserver = null
    }

    if (mutationObserver) {
      mutationObserver.disconnect()
      mutationObserver = null
    }

    if (metricsFrameId !== null) {
      cancelAnimationFrame(metricsFrameId)
      metricsFrameId = null
    }

    document.removeEventListener('mousemove', onDocumentMouseMove)
    document.removeEventListener('mouseup', onDocumentMouseUp)
  }

  onMounted(() => {
    readMetrics()
    setupObservers()
  })

  onBeforeUnmount(() => {
    teardownObservers()
  })

  return {
    isScrollable,
    scrollTopPx,
    viewportHeight,
    contentHeight,
    thumbHeightPercent,
    thumbOffsetPx,
    isDragging,
    isHovering,
    scrollTo,
    scrollToTop,
    scrollToBottom,
    refresh: scheduleMetricsRead,
    onMouseEnter,
    onMouseLeave,
    onThumbMouseDown,
  }
}
