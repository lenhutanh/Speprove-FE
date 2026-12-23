import type { GroupResType } from '@/types'

export type AdminGroup = GroupResType & {
  isSystem: boolean
  permissionIds: string[]
  memberCount: number
}

export type GroupPayload = {
  name?: string
  description: string
  permissionIds: string[]
}

export type Permission = {
  id: string
  code: string
  name: string
  description: string
  inUse: boolean
  groupCount: number
  group: { id: string; name: string }
}
