'use client'

import { PermissionGuard } from '@/components/shared/permission-guard'
import { Skeleton } from '@/components/ui/skeleton'
import type { ReactNode } from 'react'
import { AdminSidebar } from './admin-sidebar'
import { AdminTopBar } from './admin-top-bar'

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <PermissionGuard fallback={<AdminShellSkeleton />}>
      <div className='flex min-h-svh flex-col md:flex-row'>
        <AdminSidebar />
        <AdminTopBar />
        <main className='min-w-0 flex-1 px-4 py-7 md:px-8'>
          <div className='mx-auto max-w-300'>{children}</div>
        </main>
      </div>
    </PermissionGuard>
  )
}

function AdminShellSkeleton() {
  return (
    <div className='flex min-h-svh flex-col md:flex-row'>
      <aside className='border-border bg-card hidden w-60 shrink-0 space-y-3 border-r p-3.5 md:block'>
        <Skeleton className='mb-6 h-9 w-32' />
        {Array.from({ length: 9 }, (_, index) => (
          <Skeleton key={index} className='h-11 rounded-xl' />
        ))}
      </aside>
      <main className='flex-1 space-y-5 px-4 py-7 md:px-8'>
        <Skeleton className='h-8 w-44' />
        <Skeleton className='h-11 rounded-xl' />
        <Skeleton className='h-96 rounded-xl' />
      </main>
    </div>
  )
}
