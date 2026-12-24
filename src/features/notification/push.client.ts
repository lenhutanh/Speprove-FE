import notificationApiRequest from '@/features/notification/notification.api'
import { SERVICE_WORKER_PATH } from '@/features/notification/notification.constants'
import { pushConfig } from '@/features/notification/push.config'
import { logger } from '@/lib/logger'
import { useAppPreference } from '@/store'

export type PushState = NotificationPermission | 'unsupported'

let isListening = false

export function getPushState(): PushState {
  const supported =
    typeof window !== 'undefined' &&
    'Notification' in window &&
    'PushManager' in window &&
    'serviceWorker' in navigator

  return pushConfig && supported ? Notification.permission : 'unsupported'
}

/** Null when this browser cannot receive push messages. */
async function openMessaging(config: NonNullable<typeof pushConfig>) {
  const [{ getApps, initializeApp }, sdk] = await Promise.all([
    import('firebase/app'),
    import('firebase/messaging'),
  ])
  if (!(await sdk.isSupported())) return null

  const messaging = sdk.getMessaging(
    getApps()[0] ?? initializeApp(config.firebase),
  )
  if (!isListening) {
    isListening = true
    sdk.onRegistered(messaging, (fid) => {
      notificationApiRequest
        .registerDevice({ fid, platform: 'WEB' })
        .catch((error: unknown) =>
          logger.warn('Failed to save the push registration', error),
        )
    })
    sdk.onUnregistered(messaging, (fid) => {
      notificationApiRequest
        .removeDevice({ fid })
        .catch((error: unknown) =>
          logger.warn('Failed to remove the push registration', error),
        )
    })
  }
  return { messaging, sdk }
}

export async function registerDevice(): Promise<void> {
  // register() prompts by itself, so it must not run before permission is granted
  if (!pushConfig || getPushState() !== 'granted') return
  if (useAppPreference.getState().isPushOff) return

  try {
    const push = await openMessaging(pushConfig)
    if (!push) return

    await navigator.serviceWorker.register(SERVICE_WORKER_PATH)
    const serviceWorkerRegistration = await navigator.serviceWorker.ready

    await push.sdk.register(push.messaging, {
      vapidKey: pushConfig.vapidKey,
      serviceWorkerRegistration,
    })
  } catch (error) {
    logger.warn('Failed to register for push notifications', error)
  }
}

export async function unregisterDevice(): Promise<void> {
  if (!pushConfig) return

  try {
    const push = await openMessaging(pushConfig)
    await push?.sdk.unregister(push.messaging)
  } catch (error) {
    logger.warn('Failed to turn off push notifications', error)
  }
}
