import { NOTIFICATION_TARGETS } from './notification.constants'
import type { NotificationItem } from './notification.type'

export function getNotificationPath(
  notification: NotificationItem,
): string | undefined {
  return NOTIFICATION_TARGETS[notification.type]?.replace(
    /\{(\w+)\}/g,
    (_, field: string) =>
      encodeURIComponent(notification[field as keyof NotificationItem] ?? ''),
  )
}
