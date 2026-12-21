import creditPackageApiRequest, {
  creditPackageAdminApi,
} from '@/features/billing/credit-package.api'
import type {
  CreditPackagePayload,
  SetCreditPackageStatusPayload,
} from '@/features/billing/credit-package.type'
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query'

export const creditPackageKeys = {
  list: () => ['credit-package', 'list'] as const,
  adminAll: () => ['credit-package', 'admin', 'all'] as const,
}

const invalidatePackages = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: creditPackageKeys.adminAll() }),
    queryClient.invalidateQueries({ queryKey: creditPackageKeys.list() }),
  ])

export const useCreditPackageListQuery = () => {
  return useQuery({
    queryKey: creditPackageKeys.list(),
    queryFn: () => creditPackageApiRequest.getAll(),
  })
}

export const useAdminCreditPackageListQuery = () => {
  return useQuery({
    queryKey: creditPackageKeys.adminAll(),
    queryFn: () => creditPackageAdminApi.getAll(),
  })
}

export const useCreateCreditPackageMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: CreditPackagePayload) =>
      creditPackageAdminApi.create(body),
    onSettled: () => invalidatePackages(queryClient),
  })
}

export const useUpdateCreditPackageMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: CreditPackagePayload }) =>
      creditPackageAdminApi.update(id, body),
    onSettled: () => invalidatePackages(queryClient),
  })
}

export const useSetCreditPackageStatusMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string
      body: SetCreditPackageStatusPayload
    }) => creditPackageAdminApi.setStatus(id, body),
    onSettled: () => invalidatePackages(queryClient),
  })
}

export const useDeleteCreditPackageMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => creditPackageAdminApi.remove(id),
    onSettled: () => invalidatePackages(queryClient),
  })
}
