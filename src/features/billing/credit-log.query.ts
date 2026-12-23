import creditLogApiRequest, {
  creditLogAdminApi,
} from '@/features/billing/credit-log.api'
import {
  AdminCreditLogQuery,
  CreditLogQueryParams,
} from '@/features/billing/credit-log.type'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

export const creditLogKeys = {
  all: ['credit-log-list'] as const,
  list: (params?: unknown) => ['credit-log-list', params] as const,
  admin: ['credit-log-admin'] as const,
  adminList: (query: AdminCreditLogQuery) =>
    [...creditLogKeys.admin, query] as const,
}

export const useCreditLogListQuery = (
  params?: CreditLogQueryParams,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: creditLogKeys.list(params),
    queryFn: () => creditLogApiRequest.getList(params),
    placeholderData: keepPreviousData,
    ...options,
  })
}

export const useAdminCreditLogListQuery = (query: AdminCreditLogQuery) => {
  return useQuery({
    queryKey: creditLogKeys.adminList(query),
    queryFn: () => creditLogAdminApi.getList(query),
    placeholderData: keepPreviousData,
  })
}
