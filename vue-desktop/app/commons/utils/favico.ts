export interface FavicoInstance {
  badge: (value: string | number) => void
  reset: () => void
}

interface BadgeLayout {
  x: number
  y: number
  width: number
  height: number
  isWide: boolean
}

const FAVICON_CANVAS_SIZE = 32

// Legacy favico.js (animation: 'none', position: 'down') — with a slight
// upward offset so the badge does not clip at the canvas bottom edge.
const BADGE_X_RATIO = 0.4
const BADGE_Y_RATIO = 0.36
const BADGE_WIDTH_RATIO = 0.6
const BADGE_HEIGHT_RATIO = 0.56

function getFaviconLink(): HTMLLinkElement {
  const existing = document.querySelector<HTMLLinkElement>('link[rel~="icon"]')

  if (existing) {
    return existing
  }

  const link = document.createElement('link')
  link.rel = 'icon'
  link.type = 'image/png'
  document.head.appendChild(link)

  return link
}

function loadFaviconImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()

    // Prefer a non-CORS load for same-origin assets. Setting crossOrigin on
    // favicon.ico/svg without ACAO headers makes the image fail in Chromium,
    // which leaves the badge drawing on an empty canvas.
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Failed to load favicon'))
    image.src = src
  })
}

function resolveBaseFaviconSrc(link: HTMLLinkElement): string {
  const href = link.getAttribute('href') || link.href

  // Prefer the canvas-friendly SVG used by legacy when the current icon is ICO
  // or a previously painted data URL.
  if (
    href.startsWith('data:') ||
    href.endsWith('.ico') ||
    href.includes('favicon.ico')
  ) {
    return new URL('/favicon.svg', window.location.origin).href
  }

  return link.href
}

function getBadgeLayout(size: number, badge: string): BadgeLayout {
  let x = size * BADGE_X_RATIO
  let y = size * BADGE_Y_RATIO
  let width = size * BADGE_WIDTH_RATIO
  let height = size * BADGE_HEIGHT_RATIO
  let isWide = false

  if (badge.length === 2) {
    x -= width * 0.4
    width *= 1.4
    isWide = true
  } else if (badge.length >= 3) {
    x -= width * 0.65
    width *= 1.65
    isWide = true
  }

  return { x, y, width, height, isWide }
}

function drawBadge(
  context: CanvasRenderingContext2D,
  size: number,
  badge: string,
): void {
  const layout = getBadgeLayout(size, badge)
  const centerX = layout.x + layout.width / 2
  const centerY = layout.y + layout.height / 2
  const radius = layout.height / 2

  context.beginPath()

  if (layout.isWide) {
    const { x, y, width, height } = layout

    context.moveTo(x + width / 2, y)
    context.lineTo(x + width - radius, y)
    context.quadraticCurveTo(x + width, y, x + width, y + radius)
    context.lineTo(x + width, y + height - radius)
    context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
    context.lineTo(x + radius, y + height)
    context.quadraticCurveTo(x, y + height, x, y + height - radius)
    context.lineTo(x, y + radius)
    context.quadraticCurveTo(x, y, x + radius, y)
  } else {
    context.arc(centerX, centerY, radius, 0, Math.PI * 2)
  }

  context.fillStyle = '#d00'
  context.fill()
  context.closePath()

  context.beginPath()
  context.fillStyle = '#fff'
  context.font = `bold ${Math.floor(layout.height * (badge.length > 2 ? 0.85 : 1))}px sans-serif`
  context.textAlign = 'center'
  context.fillText(
    badge,
    Math.floor(centerX),
    Math.floor(layout.y + layout.height - layout.height * 0.15),
  )
  context.closePath()
}

export function formatFaviconBadge(count: number): string {
  if (count < 1) {
    return ''
  }

  if (count > 99) {
    return '99+'
  }

  return String(count)
}

export function createFavico(): FavicoInstance | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return null
  }

  const link = getFaviconLink()
  const originalHref = link.getAttribute('href') || link.href
  const baseHref = resolveBaseFaviconSrc(link)
  let baseImagePromise: Promise<HTMLImageElement> | null = null
  let renderGeneration = 0
  let lastBadge: string | null = null

  function getBaseImage(): Promise<HTMLImageElement> {
    if (!baseImagePromise) {
      baseImagePromise = loadFaviconImage(baseHref).catch(() =>
        loadFaviconImage(new URL(originalHref, window.location.origin).href).catch(() => {
          const fallback = new Image()
          fallback.width = FAVICON_CANVAS_SIZE
          fallback.height = FAVICON_CANVAS_SIZE
          return fallback
        }),
      )
    }

    return baseImagePromise
  }

  async function renderBadge(badge: string): Promise<void> {
    const generation = ++renderGeneration
    const image = await getBaseImage()

    if (generation !== renderGeneration) {
      return
    }

    const size = FAVICON_CANVAS_SIZE
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size

    const context = canvas.getContext('2d')

    if (!context) {
      return
    }

    context.clearRect(0, 0, size, size)

    try {
      context.drawImage(image, 0, 0, size, size)
    } catch {
      // Image may be empty if both SVG and ICO failed to decode.
    }

    if (badge !== '') {
      drawBadge(context, size, badge)
    }

    if (generation !== renderGeneration) {
      return
    }

    link.type = 'image/png'
    link.href = canvas.toDataURL('image/png')
  }

  return {
    badge(value: string | number) {
      const badge = value === '' || value === 0 ? '' : String(value)

      if (badge === lastBadge) {
        return
      }

      lastBadge = badge
      void renderBadge(badge)
    },
    reset() {
      lastBadge = null
      link.href = originalHref
      baseImagePromise = null
    },
  }
}
