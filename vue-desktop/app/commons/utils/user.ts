import { getStringSetting } from '@/commons/utils/settings'

export function getUserPublicId(): string {
  return getStringSetting('User.PublicId')
}
