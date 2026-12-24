import { Header } from '@/components/layout/header'
import NotificationBell from '@/features/notification/components/notification-bell'

export default function AppHeader() {
  return <Header notifications={<NotificationBell />} withNavMenu />
}
