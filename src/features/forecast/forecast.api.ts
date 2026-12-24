import { apiClient } from '@/lib/api-client'
import type { ApiResponse, ForecastTopicType, ForecastType } from '@/types'
import type {
  AdminForecastQuestionType,
  AdminForecastTopicType,
  AdminForecastType,
  CreateForecastPayload,
  ForecastAdminListQuery,
  ForecastPeriodStatus,
  ForecastQuestionListQuery,
  ForecastTopicListQuery,
  ImportForecastPayload,
  ImportQuestionsPayload,
  ImportTopicsPayload,
  SetForecastStatusPayload,
  UpdateForecastPayload,
} from './forecast.types'

export const forecastAdminApi = {
  getAll: (params?: ForecastAdminListQuery) =>
    apiClient.get<ApiResponse<AdminForecastType[]>>('/v1/forecast/all', {
      params,
    }),

  getPeriodStatus: () =>
    apiClient.get<ApiResponse<ForecastPeriodStatus>>(
      '/v1/forecast/period-status',
    ),

  getById: (id: string) =>
    apiClient.get<ApiResponse<AdminForecastType>>('/v1/forecast/:id', {
      pathParams: { id },
    }),

  create: (body: CreateForecastPayload) =>
    apiClient.post<ApiResponse<ForecastType>>('/v1/forecast', body),

  update: (id: string, body: UpdateForecastPayload) =>
    apiClient.put<ApiResponse<ForecastType>>('/v1/forecast/:id', body, {
      pathParams: { id },
    }),

  setStatus: (id: string, body: SetForecastStatusPayload) =>
    apiClient.put<ApiResponse<ForecastType>>('/v1/forecast/:id/status', body, {
      pathParams: { id },
    }),

  remove: (id: string) =>
    apiClient.delete<ApiResponse<null>>('/v1/forecast/:id', {
      pathParams: { id },
    }),

  importForecast: (body: ImportForecastPayload) =>
    apiClient.post<ApiResponse<ForecastType>>('/v1/forecast/import', body),

  importTopics: (id: string, body: ImportTopicsPayload) =>
    apiClient.post<ApiResponse<null>>('/v1/forecast/:id/import-topics', body, {
      pathParams: { id },
    }),

  importQuestions: (body: ImportQuestionsPayload) =>
    apiClient.post<ApiResponse<null>>('/v1/forecast-question/import', body),

  getTopics: (params: ForecastTopicListQuery) =>
    apiClient.get<ApiResponse<AdminForecastTopicType[]>>('/v1/forecast-topic', {
      params,
    }),

  getTopic: (id: string) =>
    apiClient.get<ApiResponse<ForecastTopicType>>('/v1/forecast-topic/:id', {
      pathParams: { id },
    }),

  getQuestions: (params: ForecastQuestionListQuery) =>
    apiClient.get<ApiResponse<AdminForecastQuestionType[]>>(
      '/v1/forecast-question',
      { params },
    ),

  getQuestion: (id: string) =>
    apiClient.get<ApiResponse<AdminForecastQuestionType>>(
      '/v1/forecast-question/:id',
      { pathParams: { id } },
    ),

  removeTopic: (id: string) =>
    apiClient.delete<ApiResponse<{ removedQuestions: number }>>(
      '/v1/forecast-question/topic-links/:id',
      { pathParams: { id } },
    ),

  removeQuestion: (id: string) =>
    apiClient.delete<ApiResponse<{ removedQuestions: number }>>(
      '/v1/forecast-question/:id',
      { pathParams: { id } },
    ),
}
