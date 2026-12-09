import { getFriendlySize } from '@/commons/utils/friendlySize'
import { resolveWebclientActionUrl } from '@/commons/utils/resolveWebclientActionUrl'

import {
  createEmptyFileViewItemActions,
  type FileViewActionId,
  type FileViewItem,
  type FileViewItemActions,
} from '../types/fileViewItem'

const VIEW_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'text/html',
  'text/plain',
  'text/css',
  'text/rfc822-headers',
  'message/delivery-status',
  'application/x-httpd-php',
  'application/javascript',
  'application/pdf',
  'application/x-pdf',
])

function getFileExtension(fileName: string): string {
  const dotIndex = fileName.lastIndexOf('.')

  if (dotIndex <= 0) {
    return ''
  }

  return fileName.slice(dotIndex + 1).toLowerCase()
}

function parseActions(raw: unknown): FileViewItemActions {
  const actions = createEmptyFileViewItemActions()

  if (!raw || typeof raw !== 'object') {
    return actions
  }

  for (const [actionName, actionData] of Object.entries(raw as Record<string, unknown>)) {
    if (actionName !== 'view' && actionName !== 'download' && actionName !== 'expand') {
      continue
    }

    if (!actionData || typeof actionData !== 'object') {
      continue
    }

    const url = typeof (actionData as Record<string, unknown>).url === 'string'
      ? (actionData as Record<string, unknown>).url as string
      : ''

    if (url === '') {
      continue
    }

    actions[actionName as FileViewActionId] = resolveWebclientActionUrl(url)
    actions.order.push(actionName as FileViewActionId)
  }

  return actions
}

function isViewSupported(mimeType: string): boolean {
  return VIEW_MIME_TYPES.has(mimeType)
}

export function excludeUnsupportedViewAction(file: FileViewItem): void {
  if (isViewSupported(file.mimeType)) {
    return
  }

  file.actions.view = ''
  file.actions.order = file.actions.order.filter((action) => action !== 'view')
}

export function parseFileViewItem(raw: Record<string, unknown>): FileViewItem {
  const fileName = typeof raw.FileName === 'string' ? raw.FileName : ''
  const sizeRaw = raw.EstimatedSize ?? raw.SizeInBytes ?? raw.Size ?? 0
  const size = typeof sizeRaw === 'number' ? sizeRaw : Number(sizeRaw)
  const actions = parseActions(raw.Actions)
  const rawThumbnailUrl = typeof raw.ThumbnailUrl === 'string' ? raw.ThumbnailUrl : ''
  const thumbnailUrl = rawThumbnailUrl !== ''
    ? `${resolveWebclientActionUrl(rawThumbnailUrl)}/${Math.random()}`
    : ''

  const file: FileViewItem = {
    id: fileName,
    fileName,
    displayName: fileName,
    tempName: typeof raw.TempName === 'string' && raw.TempName !== '' ? raw.TempName : fileName,
    mimeType: typeof raw.MimeType === 'string' ? raw.MimeType : '',
    size: Number.isFinite(size) ? size : 0,
    friendlySize: Number.isFinite(size) && size > 0 ? getFriendlySize(size) : '',
    hash: typeof raw.Hash === 'string' ? raw.Hash : '',
    extension: getFileExtension(fileName),
    thumbnailUrl,
    actions,
    uploaded: true,
    uploadError: false,
    statusText: '',
    visibleProgress: false,
    progressPercent: 0,
    downloading: false,
    visibleCancelButton: false,
    allowActions: true,
    iconAction: actions.download !== '' ? 'download' : '',
    subFiles: [],
    subFilesExpanded: false,
    expandLoading: false,
    expandLoaded: false,
  }

  excludeUnsupportedViewAction(file)

  return file
}

export function parseFileViewItems(raw: unknown): FileViewItem[] {
  if (Array.isArray(raw)) {
    return raw
      .filter((entry): entry is Record<string, unknown> => !!entry && typeof entry === 'object')
      .map((entry) => parseFileViewItem(entry))
  }

  if (!raw || typeof raw !== 'object') {
    return []
  }

  const files = (raw as Record<string, unknown>).Files

  if (!Array.isArray(files)) {
    return []
  }

  return files
    .filter((entry): entry is Record<string, unknown> => !!entry && typeof entry === 'object')
    .map((entry) => parseFileViewItem(entry))
}
