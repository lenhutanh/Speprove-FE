'use client'

import BottomNav from '@/components/layout/bottom-nav'
import { Header } from '@/components/layout/header'
import LearnerSidebar from '@/components/layout/learner-sidebar'
import { SidebarProvider } from '@/components/ui/sidebar'
import { useAuth } from '@/hooks'
import type { CSSProperties, ReactNode } from 'react'

interface AppShellProps {
  /** From the cookie: the frame of the first paint, until the profile loads */
  hasSession: boolean
  notifications: ReactNode
  children: ReactNode
}

export default function AppShell({
  hasSession,
  notifications,
  children,
}: AppShellProps) {
  const { isAuthenticated, isLoading } = useAuth()
  const isMember = isLoading ? hasSession : isAuthenticated

  return (
    <SidebarProvider
      className='flex-col'
      style={{ '--sidebar-width': '15rem' } as CSSProperties}
    >
      <Header
        notifications={notifications}
        className={isMember ? 'md:hidden' : undefined}
      />
      <div className='flex flex-1'>
        {isMember && <LearnerSidebar notifications={notifications} />}
        <main className='flex min-w-0 flex-1 flex-col'>{children}</main>
      </div>
      <BottomNav isMember={isMember} className='md:hidden' />
    </SidebarProvider>
  )
}
