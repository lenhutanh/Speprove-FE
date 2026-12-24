import type {
  HistoryParams,
  HistoryWeek,
  LearningPath,
  PaceOption,
  PaceOptionsParams,
  Progress,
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
  getWeeks: (params: HistoryParams) =>
    apiClient.get<ApiResponse<HistoryWeek[]>>('/v1/learning-path/week', {
      params,
    }),
  saveGoal: (body: SaveGoalBody) =>
    apiClient.put<ApiResponse<LearningPath>>('/v1/learning-path/goal', body),
  startTest: () =>
    apiClient.post<ApiResponse<{ mockTestId: string }>>(
      '/v1/learning-path/test',
    ),
  completeTask: (id: string) =>
    apiClient.put<ApiResponse<LearningPath>>(
      '/v1/learning-path/task/:id/complete',
      undefined,
      { pathParams: { id } },
    ),
}

export default learningPathApiRequest
