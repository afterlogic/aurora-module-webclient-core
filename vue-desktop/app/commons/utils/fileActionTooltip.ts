import { t } from '@/commons/i18n/i18n'

export function getFileDownloadTooltip(fileName: string, friendlySize: string): string {
  let tooltip = t('COREWEBCLIENT/INFO_CLICK_TO_DOWNLOAD_FILE', {
    FILENAME: fileName,
    SIZE: friendlySize,
  })

  if (friendlySize === '') {
    tooltip = tooltip.replace(' ()', '')
  }

  return tooltip
}
