'use client'

import { usePermission, type PermissionMode } from '@/hooks'
import type { ReactNode } from 'react'

interface HasPermissionProps {
  permission?: string | readonly string[]
  mode?: PermissionMode
  fallback?: ReactNode
  children: ReactNode
}

export function HasPermission({
  permission,
  mode = 'all',
  fallback = null,
  children,
}: HasPermissionProps) {
  const { can } = usePermission()

  if (!can(permission, mode)) {
    return <>{fallback}</>
  }

  return <>{children}</>
}
