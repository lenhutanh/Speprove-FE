import { Header } from '@/components/layout/header'
import NotificationBell from '@/features/notification/components/notification-bell'

export default function AppHeader({ className }: { className?: string }) {
  return (
    <Header
      notifications={<NotificationBell />}
      withNavMenu
      className={className}
    />
  )
}
