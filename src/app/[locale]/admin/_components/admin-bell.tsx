import NotificationBell from '@/features/notification/components/notification-bell'
import route from '@/routes'

export const AdminBell = () => (
  <NotificationBell
    listPath={route.adminNotifications}
    variant='ghost'
    size='icon-touch'
  />
)
