import { createApiClient } from '@/api/ajax'
import { getBoolSetting } from '@/commons/utils/settings'

export async function selectInitialMobileLayout(): Promise<boolean> {
  const { location, history } = window
  if (!getBoolSetting('CoreWebclient.CheckMobileLayout', false)
      || (location.hash && !location.hash.startsWith('#/'))
      || !window.matchMedia
      || window.matchMedia('(min-width: 768px)').matches) {
    return false
  }

  const { auroraMobileReload, ...state } = history.state ?? {}
  if (auroraMobileReload) {
    // A browser that rejected the mobile preference cookie can reopen the desktop.
    history.replaceState(state, '')
    return false
  }

  try {
    const response = await createApiClient().post({
      module: 'Core',
      method: 'SetMobile',
      parameters: { Mobile: true },
      signal: AbortSignal.timeout(5000),
    })
    if (response.Result === true) {
      history.replaceState({ ...state, auroraMobileReload: true }, '')
      location.reload()
      return true
    }
  } catch {
    // The desktop is still available if the preference cannot be saved.
  }

  return false
}
