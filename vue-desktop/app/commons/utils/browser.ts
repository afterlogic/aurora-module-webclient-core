/**
 * Legacy-compatible browser detection (CoreWebclient/js/Browser.js).
 */

function getUserAgent(): string {
  return typeof navigator !== 'undefined' ? navigator.userAgent : ''
}

export function isWindowsPhone(): boolean {
  return getUserAgent().includes('Windows Phone')
}

export function isIosDevice(): boolean {
  if (isWindowsPhone()) {
    return false
  }

  const userAgent = getUserAgent()
  const maxTouchPoints =
    typeof navigator !== 'undefined' && typeof navigator.maxTouchPoints === 'number'
      ? navigator.maxTouchPoints
      : 0

  return (
    userAgent.includes('iPhone') ||
    userAgent.includes('iPod') ||
    userAgent.includes('iPad') ||
    (userAgent.includes('Macintosh') && maxTouchPoints > 1)
  )
}

export function isAndroidDevice(): boolean {
  return !isWindowsPhone() && getUserAgent().toLowerCase().includes('android')
}

/** Legacy: `Browser.mobileDevice` */
export function isMobileDevice(): boolean {
  return isWindowsPhone() || isIosDevice() || isAndroidDevice()
}
