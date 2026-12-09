import { initAppTab, disposeAppTabForTests } from '@/commons/composables/useAppTab'
import { initSessionTimeout } from '@/commons/utils/initSessionTimeout'
import { disposeMailUnseenCountForTests } from '@/features/mail/composables/useMailUnseenCount'

export function initAppTabFeatures(): void {
  // Mail unseen is subscribed via MailUnseenCountHost (useQuery in component context).
  initAppTab()
  initSessionTimeout()
}

export function disposeAppTabFeaturesForTests(): void {
  disposeAppTabForTests()
  disposeMailUnseenCountForTests()
}
