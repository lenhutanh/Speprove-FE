import { apiClient } from '@/lib/api-client'
import { ApiResponse } from '@/types'

const questApiRequest = {
  getQuestionAudio: (id: string, voiceId: string) =>
    apiClient.get<ApiResponse<{ audioUrl: string }>>('/v1/question/:id/audio', {
      pathParams: { id },
      params: { voiceId },
    }),
}

export default questApiRequest
