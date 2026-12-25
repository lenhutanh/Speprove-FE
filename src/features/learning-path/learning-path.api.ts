import type {
  HistoryWeek,
  LearningPath,
  PaceOption,
  PaceOptionsParams,
  PageParams,
  Progress,
  ReminderSetting,
  ReviewItem,
  SaveGoalBody,
  StageReport,
  StartTestBody,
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
  saveReminder: (body: ReminderSetting) =>
    apiClient.put<ApiResponse<LearningPath>>(
      '/v1/learning-path/reminder',
      body,
    ),
  startTest: (body: StartTestBody) =>
    apiClient.post<ApiResponse<{ mockTestId: string }>>(
      '/v1/learning-path/test',
      body,
    ),
  swapTask: (id: string) =>
    apiClient.put<ApiResponse<LearningPath>>(
      '/v1/learning-path/task/:id/swap',
      undefined,
      { pathParams: { id } },
    ),
  getReport: (testId: string) =>
    apiClient.get<ApiResponse<StageReport>>(
      '/v1/learning-path/report/:testId',
      { pathParams: { testId } },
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
