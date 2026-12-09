const DEFAULT_RATIO = 0.8

export interface WebclientPopupWindowSize {
  width: number
  height: number
}

function getSizeParameters(size?: WebclientPopupWindowSize): string {
  const screenWidth = window.screen.width
  const width = size?.width ?? Math.ceil(screenWidth * DEFAULT_RATIO)
  const left = Math.ceil((screenWidth - width) / 2)

  const screenHeight = window.screen.height
  const height = size?.height ?? Math.ceil(screenHeight * DEFAULT_RATIO)
  const top = Math.ceil((screenHeight - height) / 2)

  return `,width=${width},height=${height},top=${top},left=${left}`
}

export function sanitizePopupWindowName(name: string): string {
  return name.replace(/\W/g, '')
}

/**
 * Opens a sized popup window, matching legacy CoreWebclient WindowOpener.open().
 */
export function openWebclientPopupWindow(
  url: string,
  windowName: string,
  size?: WebclientPopupWindowSize,
): Window | null {
  if (url === '') {
    return null
  }

  const popupName = sanitizePopupWindowName(windowName)
  const params = `location=no,toolbar=no,status=no,scrollbars=yes,resizable=yes,menubar=no${getSizeParameters(size)}`
  const openedWindow = window.open(url, popupName, params)

  openedWindow?.focus()

  return openedWindow
}

export function appendCacheBuster(url: string): string {
  const cacheBuster = Math.floor(Date.now() / 1000)

  if (url.endsWith('/')) {
    return `${url}${cacheBuster}`
  }

  return `${url}/${cacheBuster}`
}
