import { NOTIFICATION_TARGETS } from '@/features/notification/notification.constants'
import { useMarkAsReadMutation } from '@/features/notification/notification.query'
import { NotificationItem } from '@/features/notification/notification.type'
import { useRouter } from '@/i18n/navigation'

export function useOpenNotification() {
  const router = useRouter()
  const { mutate: markAsRead } = useMarkAsReadMutation()

  return (notification: NotificationItem) => {
    if (!notification.readAt) markAsRead(notification.id)

    const target = NOTIFICATION_TARGETS[notification.refType ?? '']
    if (target) router.push(target)
  }
}
