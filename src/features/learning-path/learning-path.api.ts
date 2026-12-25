import type {
  HistoryWeek,
  LearningPath,
  PaceOption,
  PaceOptionsParams,
  PageParams,
  Progress,
  ReviewItem,
  SaveGoalBody,
} from '@/features/learning-path/learning-path.type'
import { apiClient } from '@/lib/api-client'
import type { ApiResponse } from '@/types'

const learningPathApiRequest = {
  getMine: () =>
    apiClient.get<ApiResponse<LearningPath>>('/v1/learning-path/me'),
  getPaceOptions: (params: PaceOptionsParams) =>
    apiClient.get<ApiResponse<PaceOption[]>>('/v1/learning-path/pace-options', {
      params,
    }),
  getProgress: () =>
    apiClient.get<ApiResponse<Progress>>('/v1/learning-path/progress'),
  getWeeks: (params: PageParams) =>
    apiClient.get<ApiResponse<HistoryWeek[]>>('/v1/learning-path/week', {
      params,
    }),
  saveGoal: (body: SaveGoalBody) =>
    apiClient.put<ApiResponse<LearningPath>>('/v1/learning-path/goal', body),
  startTest: () =>
    apiClient.post<ApiResponse<{ mockTestId: string }>>(
      '/v1/learning-path/test',
    ),
  finishSession: (id: string) =>
    apiClient.put<ApiResponse<LearningPath>>(
      '/v1/learning-path/session/:id/finish',
      undefined,
      { pathParams: { id } },
    ),
  getReview: (params: PageParams) =>
    apiClient.get<ApiResponse<ReviewItem[]>>('/v1/learning-path/review', {
      params,
    }),
}

export default learningPathApiRequest
