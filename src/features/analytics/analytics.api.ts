import type {
  AccountStats,
  AttemptStats,
  ContentStats,
  ContentStatsQuery,
  ForecastStatsQuery,
  LearnerOverview,
  MockTestStats,
  PaymentStats,
  StatsQuery,
} from '@/features/analytics/analytics.type'
import { apiClient } from '@/lib/api-client'
import type { ApiResponse } from '@/types'

export const analyticsApi = {
  getPaymentStats: (query: StatsQuery) =>
    apiClient.get<ApiResponse<PaymentStats>>('/v1/payment/stats', {
      params: query,
    }),
  getAccountStats: (query: StatsQuery) =>
    apiClient.get<ApiResponse<AccountStats>>('/v1/account/stats', {
      params: query,
    }),
  getAttemptStats: (query: StatsQuery) =>
    apiClient.get<ApiResponse<AttemptStats>>('/v1/attempt/stats', {
      params: query,
    }),
  getLearnerOverview: (query: ForecastStatsQuery) =>
    apiClient.get<ApiResponse<LearnerOverview>>('/v1/attempt/stats/overview', {
      params: query,
    }),
  getContentStats: (query: ContentStatsQuery) =>
    apiClient.get<ApiResponse<ContentStats>>('/v1/attempt/stats/content', {
      params: query,
    }),
  getMockTestStats: (query: ForecastStatsQuery) =>
    apiClient.get<ApiResponse<MockTestStats[]>>('/v1/mock-test/stats', {
      params: query,
    }),
}
