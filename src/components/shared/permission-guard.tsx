'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getGroupLabel } from '@/constants'
import { useAuth, usePermission, type PermissionMode } from '@/hooks'
import { Link, useRouter } from '@/i18n/navigation'
import route from '@/routes'
import { LockKeyhole } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'

interface PermissionGuardProps {
  permission?: string | readonly string[]
  mode?: PermissionMode
  fallback?: ReactNode
  children: ReactNode
}

export function PermissionGuard({
  permission,
  mode = 'all',
  fallback,
  children,
}: PermissionGuardProps) {
  const router = useRouter()
  const { isAuthenticated, isLoading, canAccessAdmin, can } = usePermission()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace(route.login)
  }, [isAuthenticated, isLoading, router])

  // WorkspaceGate sends a learner back to the learning path
  if (isLoading || !isAuthenticated || !canAccessAdmin) {
    return (
      fallback ?? (
        <div className='space-y-4'>
          <Skeleton className='h-10 w-64' />
          <Skeleton className='h-64 w-full rounded-xl' />
        </div>
      )
    )
  }

  return can(permission, mode) ? children : <AccessDenied />
}

function AccessDenied() {
  const { user } = useAuth()

  return (
    <EmptyState
      icon={<LockKeyhole />}
      title='Bạn chưa có quyền xem mục này'
      description={`Cần quyền này thì nhờ một quản trị viên thêm vào nhóm ${user?.group ? getGroupLabel(user.group.name) : 'của bạn'}.`}
      action={
        <Button asChild variant='outline' size='touch'>
          <Link href={route.admin}>Về dashboard</Link>
        </Button>
      }
      className='border-solid'
    />
  )
}
