import notificationApiRequest from '@/features/notification/notification.api'
import { SERVICE_WORKER_PATH } from '@/features/notification/notification.constants'
import { pushConfig } from '@/features/notification/push.config'
import { logger } from '@/lib/logger'

export type PushState = NotificationPermission | 'unsupported'

let subscribed = false

export function getPushState(): PushState {
  const supported =
    typeof window !== 'undefined' &&
    'Notification' in window &&
    'PushManager' in window &&
    'serviceWorker' in navigator

  return pushConfig && supported ? Notification.permission : 'unsupported'
}

export async function registerDevice(): Promise<void> {
  // register() prompts by itself, so it must not run before permission is granted
  if (!pushConfig || getPushState() !== 'granted') return

  try {
    const [{ getApps, initializeApp }, messagingSdk] = await Promise.all([
      import('firebase/app'),
      import('firebase/messaging'),
    ])
    if (!(await messagingSdk.isSupported())) return

    const app = getApps()[0] ?? initializeApp(pushConfig.firebase)
    const messaging = messagingSdk.getMessaging(app)

    if (!subscribed) {
      subscribed = true
      messagingSdk.onRegistered(messaging, (fid) => {
        notificationApiRequest
          .registerDevice({ fid, platform: 'WEB' })
          .catch((error: unknown) =>
            logger.warn('Failed to save the push registration', error),
          )
      })
    }

    await navigator.serviceWorker.register(SERVICE_WORKER_PATH)
    const serviceWorkerRegistration = await navigator.serviceWorker.ready

    await messagingSdk.register(messaging, {
      vapidKey: pushConfig.vapidKey,
      serviceWorkerRegistration,
    })
  } catch (error) {
    logger.warn('Failed to register for push notifications', error)
  }
}
