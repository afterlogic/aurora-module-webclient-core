import type { ComposeRouteFileItem } from './composeRouteData'

export interface FilesMailAttachment {
  hash: string
  fileName: string
  size: number
  mimeType: string
  downloadUrl: string
}

export interface FilesMailIntegration {
  isAvailable: () => boolean
  selectFiles: () => Promise<ComposeRouteFileItem[]>
  saveAttachments: (accountId: number, attachments: FilesMailAttachment[]) => Promise<void>
}
