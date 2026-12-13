import paymentApiRequest from '@/features/billing/payment.api'
import { CreatePaymentType } from '@/features/billing/payment.type'
import { useMutation, useQuery } from '@tanstack/react-query'

export const paymentKeys = {
  all: ['payment'] as const,
  detail: (id: string) => ['payment', id] as const,
}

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
