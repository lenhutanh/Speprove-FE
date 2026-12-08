import creditLogApiRequest from '@/features/billing/credit-log.api'
import { CreditLogQueryParams } from '@/features/billing/credit-log.type'
import { creditLogKeys } from '@/queries/query-keys'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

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
