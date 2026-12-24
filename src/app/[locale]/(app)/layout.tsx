import AppShell from '@/components/layout/app-shell'
import { storageKeys } from '@/constants'
import NotificationBell from '@/features/notification/components/notification-bell'
import { cookies } from 'next/headers'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = await cookies()

  return (
    <AppShell
      hasSession={cookieStore.has(storageKeys.ACCESS_TOKEN)}
      notifications={<NotificationBell />}
    >
      {children}
    </AppShell>
  )
}
