import { DEVICE_ID_COOKIE_KEY } from '@/commons/config/cookies'
import { cookieStorage } from '@/commons/utils/storages/storages'

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = (Math.random() * 16) | 0
    const value = char === 'x' ? random : (random & 0x3) | 0x8

    return value.toString(16)
  })
}

export function ensureDeviceId(): string {
  const existingId = cookieStorage.getItem(DEVICE_ID_COOKIE_KEY)

  if (existingId) {
    return existingId
  }

  const deviceId = generateUUID()
  cookieStorage.setItem(DEVICE_ID_COOKIE_KEY, deviceId)

  return deviceId
}
