import { t } from '@/commons/i18n/i18n'
import { downloadByUrl } from '@/commons/utils/downloadByUrl'
import { resolveWebclientActionUrl } from '@/commons/utils/resolveWebclientActionUrl'
import { appendCacheBuster, openWebclientPopupWindow } from '@/commons/utils/windowOpener'

import type { FileViewItem, FileViewActionId } from '../types/fileViewItem'

import { getFileViewImportHandler } from './fileViewImportRegistry'

export function openFileViewUrl(actionUrl: string): void {
  const resolvedUrl = resolveWebclientActionUrl(actionUrl)

  if (resolvedUrl === '') {
    return
  }

  const url = appendCacheBuster(resolvedUrl)

  openWebclientPopupWindow(url, url)
}

export function downloadFileViewUrl(actionUrl: string, isEml = false): void {
  const resolvedUrl = resolveWebclientActionUrl(actionUrl)

  if (resolvedUrl === '') {
    return
  }

  downloadByUrl(appendCacheBuster(resolvedUrl), isEml)
}

export function getFileViewActionLabel(
  action: FileViewActionId | '',
  loading = false,
  file?: FileViewItem,
): string {
  if (action === 'import') {
    const handler = file ? getFileViewImportHandler(file) : null

    return handler?.getLabel() ?? t('OPENPGPWEBCLIENT/ACTION_IMPORT_KEY')
  }

  if (action === 'expand') {
    if (loading) {
      return t('COREWEBCLIENT/INFO_LOADING')
    }

    return t('COREWEBCLIENT/ACTION_EXPAND_FILE')
  }

  if (action === 'download') {
    return t('COREWEBCLIENT/ACTION_DOWNLOAD_FILE')
  }

  if (action === 'view') {
    return t('COREWEBCLIENT/ACTION_VIEW_FILE')
  }

  return ''
}

export function getFileViewCollapseLabel(): string {
  return t('COREWEBCLIENT/ACTION_COLLAPSE_FILE')
}
