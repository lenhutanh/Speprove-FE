import creditPackageApiRequest from '@/features/billing/credit-package.api'
import { useQuery } from '@tanstack/react-query'

export const creditPackageKeys = {
  all: ['credit-package'] as const,
  list: () => ['credit-package', 'list'] as const,
}

export const useCreditPackageListQuery = () => {
  return useQuery({
    queryKey: creditPackageKeys.list(),
    queryFn: () => creditPackageApiRequest.getAll(),
  })
}
