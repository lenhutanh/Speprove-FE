import { apiClient } from '@/lib/api-client'
import { ApiResponse, SelectVoiceBodyType, UpdateProfileType } from '@/types'
import { UserResType } from '@/types/account.type'

const accountApiRequest = {
  getMe: () => apiClient.get<ApiResponse<UserResType>>('/v1/account/me'),
  updateProfile: (body: UpdateProfileType) =>
    apiClient.put<ApiResponse<any>>('/v1/account/update-profile', body),
  selectVoice: (body: SelectVoiceBodyType) =>
    apiClient.put<ApiResponse<null>>('/v1/account/select-voice', body),
}

export default accountApiRequest
