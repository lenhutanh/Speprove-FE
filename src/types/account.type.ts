import { AccountStatusType } from '@/constants'
import {
  selectVoiceSchema,
  updateProfileSchema,
} from '@/validations/account.schema'
import { z } from 'zod'
import { GroupResType } from './group.type'

export type UserResType = {
  id: string
  email: string
  fullName: string
  avatarUrl?: string
  isSuperAdmin: boolean
  group: GroupResType
  status: AccountStatusType
  createdAt: string
  selectedVoiceId?: string
  balance: number
  hasPassword: boolean
}

export type UpdateProfileType = z.infer<typeof updateProfileSchema>
export type SelectVoiceBodyType = z.infer<typeof selectVoiceSchema>
