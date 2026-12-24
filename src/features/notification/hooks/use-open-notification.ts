import { useMarkAsReadMutation } from '@/features/notification/notification.query'
import { NotificationItem } from '@/features/notification/notification.type'
import { getNotificationPath } from '@/features/notification/notification.util'
import { useRouter } from '@/i18n/navigation'

export function useOpenNotification() {
  const router = useRouter()
  const { mutate: markAsRead } = useMarkAsReadMutation()

  return (notification: NotificationItem) => {
    if (!notification.readAt) markAsRead(notification.id)

    const path = getNotificationPath(notification)
    if (path) router.push(path)
  }
}
