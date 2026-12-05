import { apiClient } from '@/lib/api-client'
import {
  ApiResponse,
  CreateSpeakingSessionRequest,
  CurrentQuestionResponse,
  SpeakingSessionResponseDto,
} from '@/types'

const speakingSessionApiRequest = {
  create: (body: CreateSpeakingSessionRequest) =>
    apiClient.post<ApiResponse<SpeakingSessionResponseDto>>(
      '/v1/speaking-session',
      body,
    ),
  getCurrentQuestion: (id: string) =>
    apiClient.get<ApiResponse<CurrentQuestionResponse>>(
      '/v1/speaking-session/:id/current-question',
      { pathParams: { id } },
    ),
  getList: () =>
    apiClient.get<ApiResponse<SpeakingSessionResponseDto[]>>(
      '/v1/speaking-session',
    ),
  getDetails: (id: string) =>
    apiClient.get<ApiResponse<SpeakingSessionResponseDto>>(
      '/v1/speaking-session/:id',
      { pathParams: { id } },
    ),
  retry: (id: string) =>
    apiClient.post<ApiResponse<SpeakingSessionResponseDto>>(
      '/v1/speaking-session/:id/retry',
      undefined,
      { pathParams: { id } },
    ),
}

export default speakingSessionApiRequest
