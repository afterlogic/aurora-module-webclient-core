import { t } from '@/commons/i18n/i18n'
import type { AppHeaderItemState } from '@/commons/store/appHeader.store'

/**
 * Resolve header tab label: literal `linkText` override, else `t(linkTextKey)`.
 * Call from Vue templates/computeds so locale changes stay reactive.
 */
export function resolveAppHeaderLinkText(
  item: Pick<AppHeaderItemState, 'linkText' | 'linkTextKey'>,
): string {
  if (item.linkText !== '') {
    return item.linkText
  }

  if (item.linkTextKey !== '') {
    return t(item.linkTextKey)
  }

  return ''
}
