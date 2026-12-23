import { analyticsApi } from '@/features/analytics/analytics.api'
import { STATS_KEEP_MS } from '@/features/analytics/analytics.constants'
import type {
  ContentStatsQuery,
  ForecastStatsQuery,
  StatsQuery,
} from '@/features/analytics/analytics.type'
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
  overview: (query: ForecastStatsQuery) =>
    [...analyticsKeys.all, 'overview', query] as const,
  content: (query: ContentStatsQuery) =>
    [...analyticsKeys.all, 'content', query] as const,
  mockTest: (query: ForecastStatsQuery) =>
    [...analyticsKeys.all, 'mock-test', query] as const,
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

export const useLearnerOverviewQuery = (
  query: ForecastStatsQuery,
  enabled = true,
) => {
  return useQuery({
    ...KEEP_RESULT,
    queryKey: analyticsKeys.overview(query),
    queryFn: () => analyticsApi.getLearnerOverview(query),
    enabled,
  })
}

export const useContentStatsQuery = (query: ContentStatsQuery) => {
  return useQuery({
    ...KEEP_RESULT,
    placeholderData: undefined,
    queryKey: analyticsKeys.content(query),
    queryFn: () => analyticsApi.getContentStats(query),
  })
}

export const useMockTestStatsQuery = (
  query: ForecastStatsQuery,
  enabled = true,
) => {
  return useQuery({
    ...KEEP_RESULT,
    queryKey: analyticsKeys.mockTest(query),
    queryFn: () => analyticsApi.getMockTestStats(query),
    enabled,
  })
}
