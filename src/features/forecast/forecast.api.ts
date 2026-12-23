import { apiClient } from '@/lib/api-client'
import type { ApiResponse, ForecastType } from '@/types'
import type {
  CreateForecastPayload,
  ForecastAdminListQuery,
  ForecastPeriodStatus,
  ImportForecastPayload,
  ImportQuestionsPayload,
  ImportTopicsPayload,
  SetForecastStatusPayload,
  UpdateForecastPayload,
} from './forecast.types'

export const forecastAdminApi = {
  getAll: (params?: ForecastAdminListQuery) =>
    apiClient.get<ApiResponse<ForecastType[]>>('/v1/forecast/all', { params }),

  getPeriodStatus: () =>
    apiClient.get<ApiResponse<ForecastPeriodStatus>>(
      '/v1/forecast/period-status',
    ),

  getById: (id: string) =>
    apiClient.get<ApiResponse<ForecastType>>('/v1/forecast/:id', {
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
}
