'use client'

import { useAuth } from '@/hooks'
import { isStaff } from '@/routes/workspace'

export type PermissionMode = 'all' | 'any'

export function checkPermission(
  permissions: readonly string[] | undefined,
  required?: string | readonly string[],
  mode: PermissionMode = 'all',
): boolean {
  if (!required || (Array.isArray(required) && required.length === 0)) {
    return true
  }
  if (!permissions || permissions.length === 0) return false

  const list = typeof required === 'string' ? [required] : required
  return mode === 'any'
    ? list.some((code) => permissions.includes(code))
    : list.every((code) => permissions.includes(code))
}

export function usePermission() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const permissions = user?.group?.permissions ?? []

  const can = (
    required?: string | readonly string[],
    mode: PermissionMode = 'all',
  ) => checkPermission(permissions, required, mode)

  return {
    permissions,
    isAuthenticated,
    isLoading,
    canAccessAdmin: isStaff(user),
    can,
  }
}
