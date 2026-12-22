import type { UpdateProfileType } from '@/features/account/account.type'
import { apiClient } from '@/lib/api-client'
import type { UserResType } from '@/types'
import { ApiResponse } from '@/types'

export const accountApi = {
  updateProfile: (body: UpdateProfileType) =>
    apiClient.put<ApiResponse<UserResType>>('/v1/account/update-profile', body),
}
