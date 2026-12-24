import { initAppTab, disposeAppTabForTests } from '@/commons/composables/useAppTab'
import { initSessionTimeout } from '@/commons/utils/initSessionTimeout'
import { desktopModules } from '@/commons/desktopModules'

export function initAppTabFeatures(): void {
  initAppTab()
  initSessionTimeout()
}

export function disposeAppTabFeaturesForTests(): void {
  disposeAppTabForTests()
  for (const module of desktopModules) {
    module.disposeAppTabForTests?.()
  }
}
