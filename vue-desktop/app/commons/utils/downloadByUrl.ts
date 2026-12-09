function isChromeBrowser(): boolean {
  const userAgent = navigator.userAgent.toLowerCase()

  return /chrome/.test(userAgent) && !/opr/.test(userAgent) && !/edg/.test(userAgent)
}

/**
 * Downloads a file by URL through a hidden iframe (legacy UrlUtils.downloadByUrl).
 * Chrome opens .eml downloads in a new window instead of using an iframe.
 */
export function downloadByUrl(url: string, isEml = false): void {
  if (url === '') {
    return
  }

  if (isChromeBrowser() && isEml) {
    window.open(url)
    return
  }

  const iframe = document.createElement('iframe')

  iframe.style.display = 'none'
  document.body.appendChild(iframe)
  iframe.src = url

  window.setTimeout(() => {
    iframe.remove()
  }, 60_000)
}
