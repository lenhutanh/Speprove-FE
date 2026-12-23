import type {
  AccountStats,
  AttemptStats,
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
}
