export type FileViewActionId = 'view' | 'download' | 'expand' | 'import'

export interface MailEmlExpandContext {
  type: 'mail-eml'
  accountId: number
  folder: string
  uid: string
  rfc822MimeIndex: string
  hash: string
}

export type FileViewExpandContext = MailEmlExpandContext

export interface FileViewItemActions {
  view: string
  download: string
  expand: string
  import: string
  order: FileViewActionId[]
}

export interface MailReplySource {
  accountId: number
  from: { email: string }[]
}

export interface FileViewItem {
  id: string
  fileName: string
  displayName: string
  tempName: string
  mimeType: string
  size: number
  friendlySize: string
  hash: string
  extension: string
  thumbnailUrl: string
  actions: FileViewItemActions
  uploaded: boolean
  uploadError: boolean
  statusText: string
  visibleProgress: boolean
  progressPercent: number
  downloading: boolean
  visibleCancelButton: boolean
  allowActions: boolean
  iconAction: FileViewActionId | ''
  subFiles: FileViewItem[]
  subFilesExpanded: boolean
  expandLoading: boolean
  expandLoaded: boolean
  expandContext?: FileViewExpandContext
  content?: string
  replyToMessage?: MailReplySource
}

export function createEmptyFileViewItemActions(): FileViewItemActions {
  return {
    view: '',
    download: '',
    expand: '',
    import: '',
    order: [],
  }
}
