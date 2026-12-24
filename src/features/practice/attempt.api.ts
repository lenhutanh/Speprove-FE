import { IDEMPOTENCY_KEY_HEADER } from '@/features/practice/attempt.constants'
import {
  AttemptDetail,
  AttemptLeaderBoardType,
  AttemptListItem,
  AttemptQueryType,
  AttemptResponseDto,
  CreateAttemptBodyType,
  GetLeaderboardQueryType,
  GetWordAudioQueryType,
  PracticeSummary,
} from '@/features/practice/attempt.type'
import { apiClient } from '@/lib/api-client'
import { ApiResponse } from '@/types'

const attemptApiRequest = {
  create: (body: CreateAttemptBodyType, idempotencyKey: string) =>
    apiClient.post<ApiResponse<AttemptResponseDto>>('/v1/attempt', body, {
      headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey },
    }),
  getDetails: (id: string) =>
    apiClient.get<ApiResponse<AttemptDetail>>('/v1/attempt/:id', {
      pathParams: { id },
    }),
  getList: (params: AttemptQueryType) =>
    apiClient.get<ApiResponse<AttemptListItem[]>>('/v1/attempt', {
      params,
    }),
  getLeaderBoard: (params: GetLeaderboardQueryType) =>
    apiClient.get<ApiResponse<AttemptLeaderBoardType[]>>(
      '/v1/attempt/leaderboard',
      { params },
    ),
  getPracticeSummary: (forecastId: string) =>
    apiClient.get<ApiResponse<PracticeSummary>>(
      '/v1/attempt/practice-summary',
      {
        params: { forecastId },
      },
    ),
  toggleShare: (id: string, isPublic: boolean) =>
    apiClient.put<ApiResponse<AttemptResponseDto>>(
      '/v1/attempt/:id/share',
      { isPublic },
      { pathParams: { id } },
    ),
  getWordAudio: (id: string, params: GetWordAudioQueryType) =>
    apiClient.get<ApiResponse<{ audioUrl: string }>>(
      '/v1/attempt/:id/word-audio',
      {
        pathParams: { id },
        params,
      },
    ),
}

export default attemptApiRequest
