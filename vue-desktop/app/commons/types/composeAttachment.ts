export interface ComposeAttachment {
  uploadUid: string
  tempName: string
  fileName: string
  mimeType: string
  size: number
  hash: string
  cid: string
  contentLocation: string
  uploadStarted: boolean
  uploaded: boolean
  uploadError: boolean
  linked: boolean
  inline: boolean
  statusText: string
  progressPercent: number
  visibleProgress: boolean
  thumbnailUrl: string
  viewUrl: string
  downloadUrl: string
}
