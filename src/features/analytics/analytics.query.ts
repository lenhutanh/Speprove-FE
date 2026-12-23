import { analyticsApi } from '@/features/analytics/analytics.api'
import { STATS_KEEP_MS } from '@/features/analytics/analytics.constants'
import type { StatsQuery } from '@/features/analytics/analytics.type'
import { adminPaymentKeys } from '@/features/billing/payment.query'
import type { ApiResponse } from '@/types'
import {
  keepPreviousData,
  useQuery,
  type UseQueryResult,
} from '@tanstack/react-query'

export type StatsResult<T> = UseQueryResult<ApiResponse<T>>

const KEEP_RESULT = {
  staleTime: STATS_KEEP_MS,
  gcTime: STATS_KEEP_MS,
  refetchOnWindowFocus: false,
  placeholderData: keepPreviousData,
} as const

export const analyticsKeys = {
  all: ['analytics'] as const,
  payment: (query: StatsQuery) =>
    [...adminPaymentKeys.all, 'stats', query] as const,
  account: (query: StatsQuery) =>
    [...analyticsKeys.all, 'account', query] as const,
  attempt: (query: StatsQuery) =>
    [...analyticsKeys.all, 'attempt', query] as const,
}

export const usePaymentStatsQuery = (query: StatsQuery, enabled: boolean) => {
  return useQuery({
    ...KEEP_RESULT,
    queryKey: analyticsKeys.payment(query),
    queryFn: () => analyticsApi.getPaymentStats(query),
    enabled,
  })
}

export const useAccountStatsQuery = (query: StatsQuery, enabled: boolean) => {
  return useQuery({
    ...KEEP_RESULT,
    queryKey: analyticsKeys.account(query),
    queryFn: () => analyticsApi.getAccountStats(query),
    enabled,
  })
}

export const useAttemptStatsQuery = (query: StatsQuery, enabled: boolean) => {
  return useQuery({
    ...KEEP_RESULT,
    queryKey: analyticsKeys.attempt(query),
    queryFn: () => analyticsApi.getAttemptStats(query),
    enabled,
  })
}
