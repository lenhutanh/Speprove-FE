'use client'

import { Skeleton } from '@/components/ui/skeleton'
import { usePermission, type PermissionMode } from '@/hooks'
import { useRouter } from '@/i18n/navigation'
import route from '@/routes'
import { useEffect, type ReactNode } from 'react'

interface PermissionGuardProps {
  permission?: string | readonly string[]
  mode?: PermissionMode
  redirectTo?: string
  fallback?: ReactNode
  children: ReactNode
}

export function PermissionGuard({
  permission,
  mode = 'all',
  redirectTo,
  fallback,
  children,
}: PermissionGuardProps) {
  const router = useRouter()
  const { isAuthenticated, isLoading, canAccessAdmin, can } = usePermission()

  const hasAccess =
    isAuthenticated && canAccessAdmin && (!permission || can(permission, mode))

  useEffect(() => {
    if (isLoading) return
    if (!isAuthenticated) {
      router.replace(route.login)
      return
    }
    // WorkspaceGate sends a learner back to the learning path
    if (!canAccessAdmin) return
    if (permission && !can(permission, mode)) {
      router.replace(redirectTo ?? route.admin)
    }
  }, [
    can,
    canAccessAdmin,
    isAuthenticated,
    isLoading,
    mode,
    permission,
    redirectTo,
    router,
  ])

  if (isLoading || !hasAccess) {
    return (
      <>
        {fallback ?? (
          <div className='flex min-h-screen flex-col gap-4 p-6'>
            <Skeleton className='h-10 w-64' />
            <Skeleton className='h-48 w-full rounded-xl' />
            <Skeleton className='h-64 w-full rounded-xl' />
          </div>
        )}
      </>
    )
  }

  return <>{children}</>
}
