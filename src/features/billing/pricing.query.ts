import pricingApiRequest, {
  pricingAdminApi,
} from '@/features/billing/pricing.api'
import type { UpdatePricingPayload } from '@/features/billing/pricing.type'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export const pricingKeys = {
  all: ['pricing'] as const,
}

export const usePricingQuery = () => {
  return useQuery({
    queryKey: pricingKeys.all,
    queryFn: () => pricingApiRequest.getAll(),
  })
}

export const useUpdatePricingMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdatePricingPayload }) =>
      pricingAdminApi.update(id, body),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: pricingKeys.all }),
  })
}
