import paymentApiRequest from '@/features/billing/payment.api'
import { CreatePaymentType } from '@/features/billing/payment.type'
import { paymentKeys } from '@/queries/query-keys'
import { useMutation, useQuery } from '@tanstack/react-query'

export const useCreatePaymentMutation = () => {
  return useMutation({
    mutationKey: ['create-payment'],
    mutationFn: (body: CreatePaymentType) => paymentApiRequest.create(body),
  })
}

export const usePaymentQuery = (
  id: string,
  options?: {
    enabled?: boolean
    refetchOnWindowFocus?: boolean
  },
) => {
  return useQuery({
    queryKey: paymentKeys.detail(id),
    queryFn: () => paymentApiRequest.getById(id),
    ...options,
  })
}
