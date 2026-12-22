import type { updateProfileSchema } from '@/features/account/account.schema'
import type { UserResType } from '@/types'
import { z } from 'zod'
import type { AccountStatusType } from './account.constants'

export type UpdateProfileType = z.infer<typeof updateProfileSchema>

export type AdminAccount = UserResType

export type AccountListQuery = {
  search?: string
  status?: AccountStatusType
  groupId?: string
  page?: number
  limit?: number
}

export type SetAccountStatusPayload = { status: AccountStatusType }

export type SetAccountGroupPayload = { groupId: string }
