import { VoiceType } from '@/features/voice/voice.type'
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
}

export default voiceApiRequest
