import type { Permission } from './group.type'

export type PermissionItem = Omit<Permission, 'group'>

/** Shown as "mục", so it is not mixed up with the groups of accounts */
export type AdminPermissionGroup = {
  id: string
  name: string
  permissions: PermissionItem[]
}

export type PermissionGroupPayload = { name: string }

export type PermissionPayload = {
  code?: string
  name: string
  description: string
  permissionGroupId: string
}

export type RemovedPermissionResult = { removedFromGroups: number }
