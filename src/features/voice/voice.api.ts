import type {
  AdminVoiceListQuery,
  AdminVoiceType,
  CreateVoicePayload,
  EngineVoiceType,
  SelectVoiceBodyType,
  SetVoiceStatusPayload,
  UpdateVoicePayload,
  VoiceType,
} from '@/features/voice/voice.type'
import { apiClient } from '@/lib/api-client'
import { ApiResponse } from '@/types'

const voiceApiRequest = {
  getDefault: () => apiClient.get<ApiResponse<VoiceType>>('/v1/voice/default'),
  getList: () => apiClient.get<ApiResponse<VoiceType[]>>('/v1/voice'),
  getSampleAudio: (id: string) =>
    apiClient.get<ApiResponse<{ audioUrl: string }>>(
      '/v1/voice/:id/sample-audio',
      { pathParams: { id } },
    ),
  selectVoice: (body: SelectVoiceBodyType) =>
    apiClient.put<ApiResponse<null>>('/v1/account/select-voice', body),
}

export const voiceAdminApi = {
  getAll: (query?: AdminVoiceListQuery) =>
    apiClient.get<ApiResponse<AdminVoiceType[]>>('/v1/voice/all', {
      params: query,
    }),

  getEngineVoices: () =>
    apiClient.get<ApiResponse<EngineVoiceType[]>>('/v1/voice/engine-voices'),

  create: (body: CreateVoicePayload) =>
    apiClient.post<ApiResponse<AdminVoiceType>>('/v1/voice', body),

  update: (id: string, body: UpdateVoicePayload) =>
    apiClient.put<ApiResponse<AdminVoiceType>>('/v1/voice/:id', body, {
      pathParams: { id },
    }),

  setStatus: (id: string, body: SetVoiceStatusPayload) =>
    apiClient.put<ApiResponse<AdminVoiceType>>('/v1/voice/:id/status', body, {
      pathParams: { id },
    }),

  remove: (id: string) =>
    apiClient.delete<ApiResponse<null>>('/v1/voice/:id', {
      pathParams: { id },
    }),

  setDefault: (id: string) =>
    apiClient.put<ApiResponse<AdminVoiceType>>(
      '/v1/voice/:id/default',
      undefined,
      { pathParams: { id } },
    ),
}

export default voiceApiRequest
