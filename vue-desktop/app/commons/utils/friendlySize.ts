import { t } from '@/commons/i18n/i18n'

const BYTES_IN_KB = 1024
const BYTES_IN_MB = BYTES_IN_KB * BYTES_IN_KB
const BYTES_IN_GB = BYTES_IN_KB * BYTES_IN_KB * BYTES_IN_KB

function roundNumber(value: number, precision: number): number {
  const factor = 10 ** precision

  return Math.round(value * factor) / factor
}

export function getFriendlySize(sizeInBytes: number): string {
  const bytes = Math.trunc(sizeInBytes)

  if (bytes >= BYTES_IN_GB) {
    return `${roundNumber(bytes / BYTES_IN_GB, 1)}${t('COREWEBCLIENT/LABEL_GIGABYTES')}`
  }

  if (bytes >= BYTES_IN_MB) {
    return `${roundNumber(bytes / BYTES_IN_MB, 1)}${t('COREWEBCLIENT/LABEL_MEGABYTES')}`
  }

  if (bytes >= BYTES_IN_KB) {
    return `${roundNumber(bytes / BYTES_IN_KB, 0)}${t('COREWEBCLIENT/LABEL_KILOBYTES')}`
  }

  return `${bytes}${t('COREWEBCLIENT/LABEL_BYTES')}`
}
