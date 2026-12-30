import type { DesktopModule } from '@/commons/desktopModules'
import { registerCoreWebclientSettingsTabs } from '@/features/core-webclient/registerSettingsTabs'

export default {
  settingsTabs: { order: 10, register: registerCoreWebclientSettingsTabs },
} satisfies DesktopModule
