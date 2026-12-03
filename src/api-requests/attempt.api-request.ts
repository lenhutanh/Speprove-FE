import { apiClient } from '@/lib/api-client'
import {
  ApiResponse,
  AttemptDetail,
  AttemptLeaderBoardType,
  AttemptListItem,
  AttemptQueryType,
  AttemptResponseDto,
  CreateAttemptBodyType,
  GetLeaderboardQueryType,
  GetWordAudioQueryType,
} from '@/types'

const attemptApiRequest = {
  create: (body: CreateAttemptBodyType) =>
    apiClient.post<ApiResponse<AttemptResponseDto>>('/v1/attempt', body),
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
  retry: (id: string) =>
    apiClient.post<ApiResponse<AttemptResponseDto>>(
      '/v1/attempt/:id/retry',
      undefined,
      { pathParams: { id } },
    ),
}

export default attemptApiRequest
