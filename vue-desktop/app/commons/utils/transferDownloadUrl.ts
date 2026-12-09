import { resolveWebclientActionUrl } from '@/commons/utils/resolveWebclientActionUrl'

/**
 * Builds a Chrome DownloadURL payload for dragging a file out of the UI.
 * Legacy: CAbstractFileModel.prototype.generateTransferDownloadUrl
 */
export function generateTransferDownloadUrl(
  mimeType: string,
  fileName: string,
  downloadActionUrl: string,
): string {
  const link = /^https?:\/\//i.test(downloadActionUrl)
    ? downloadActionUrl
    : resolveWebclientActionUrl(downloadActionUrl)

  return `${mimeType}:${fileName}:${link}`
}
