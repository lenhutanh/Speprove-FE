import creditLogApiRequest from '@/features/billing/credit-log.api'
import { CreditLogQueryParams } from '@/features/billing/credit-log.type'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

export const creditLogKeys = {
  all: ['credit-log-list'] as const,
  list: (params?: unknown) => ['credit-log-list', params] as const,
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
