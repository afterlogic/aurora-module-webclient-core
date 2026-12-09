import { t } from '@/commons/i18n/i18n'

export interface DateFormatOption {
  name: string
  value: string
}

export function getDateFormatsForSelector(formats: string[]): DateFormatOption[] {
  return formats.map((dateFormat) => {
    switch (dateFormat) {
      case 'MM/DD/YYYY':
        return {
          name: t('COREWEBCLIENT/LABEL_DATEFORMAT_MMDDYYYY'),
          value: dateFormat,
        }
      case 'DD/MM/YYYY':
        return {
          name: t('COREWEBCLIENT/LABEL_DATEFORMAT_DDMMYYYY'),
          value: dateFormat,
        }
      case 'DD Month YYYY':
        return {
          name: t('COREWEBCLIENT/LABEL_DATEFORMAT_DDMONTHYYYY'),
          value: dateFormat,
        }
      default:
        return { name: dateFormat, value: dateFormat }
    }
  })
}
