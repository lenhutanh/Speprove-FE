import creditPackageApiRequest from '@/features/billing/credit-package.api'
import { creditPackageKeys } from '@/queries/query-keys'
import { useQuery } from '@tanstack/react-query'

export const useCreditPackageListQuery = () => {
  return useQuery({
    queryKey: creditPackageKeys.list(),
    queryFn: () => creditPackageApiRequest.getAll(),
  })
}
