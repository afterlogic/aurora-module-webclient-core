import { getStaticAssetUrl } from '@/commons/utils/staticAssetUrl'

const DEFAULT_NOTIFICATION_ICON = getStaticAssetUrl('static/styles/images/logo_140x140.png')

const activeNotifications: Notification[] = []

export interface DesktopNotifyParams {
  action: 'show' | 'hide' | 'hideAll'
  title?: string
  body?: string
  dir?: NotificationDirection
  lang?: string
  tag?: string
  icon?: string
  timeout?: number
  callback?: () => void
}

function closeNotification(notification: Notification): void {
  notification.close()

  const index = activeNotifications.indexOf(notification)

  if (index >= 0) {
    activeNotifications.splice(index, 1)
  }
}

function showNotification(params: DesktopNotifyParams): void {
  if (typeof window.Notification === 'undefined') {
    return
  }

  if (window.Notification.permission === 'denied') {
    return
  }

  const options: NotificationOptions = {
    body: params.body ?? '',
    dir: params.dir ?? 'auto',
    lang: params.lang ?? '',
    tag: params.tag ?? String(Math.floor(Math.random() * 900) + 100),
    icon: params.icon ?? DEFAULT_NOTIFICATION_ICON,
  }

  const display = (): void => {
    const notification = new window.Notification(params.title ?? '', options)

    notification.onclick = () => {
      params.callback?.()
      closeNotification(notification)
    }

    if (params.timeout != null && params.timeout > 0) {
      window.setTimeout(() => {
        closeNotification(notification)
      }, params.timeout)
    }

    activeNotifications.push(notification)
  }

  if (window.Notification.permission === 'granted') {
    display()
    return
  }

  if (window.Notification.permission === 'default') {
    void window.Notification.requestPermission().then((permission) => {
      if (permission === 'granted') {
        display()
      }
    })
  }
}

export function desktopNotify(params: DesktopNotifyParams): void {
  if (!params) {
    return
  }

  switch (params.action) {
    case 'show':
      showNotification(params)
      break
    case 'hide':
      activeNotifications.forEach((notification, index) => {
        if (params.tag != null && notification.tag === params.tag) {
          closeNotification(notification)
          activeNotifications.splice(index, 1)
        }
      })
      break
    case 'hideAll':
      activeNotifications.forEach((notification) => {
        closeNotification(notification)
      })
      activeNotifications.length = 0
      break
  }
}
