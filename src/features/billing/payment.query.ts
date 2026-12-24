import { adminAccountKeys } from '@/features/account/account.query'
import paymentApiRequest, {
  paymentAdminApi,
} from '@/features/billing/payment.api'
import {
  AdminPaymentListQuery,
  CreatePaymentType,
  PaymentSummaryQuery,
} from '@/features/billing/payment.type'
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

export const paymentKeys = {
  all: ['payment'] as const,
  detail: (id: string) => ['payment', id] as const,
}

export const useCreatePaymentMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['create-payment'],
    mutationFn: (body: CreatePaymentType) => paymentApiRequest.create(body),
    onSuccess: (payment) =>
      queryClient.setQueryData(paymentKeys.detail(payment.data.id), payment),
  })
}

export const usePaymentQuery = (id: string) => {
  return useQuery({
    queryKey: paymentKeys.detail(id),
    queryFn: () => paymentApiRequest.getById(id),
    refetchOnWindowFocus: 'always',
  })
}

export const adminPaymentKeys = {
  all: ['payment', 'admin'] as const,
  list: (query: AdminPaymentListQuery) =>
    [...adminPaymentKeys.all, 'list', query] as const,
  summary: (query: PaymentSummaryQuery) =>
    [...adminPaymentKeys.all, 'summary', query] as const,
}

export const useAdminPaymentListQuery = (
  query: AdminPaymentListQuery,
  enabled = true,
) => {
  return useQuery({
    queryKey: adminPaymentKeys.list(query),
    queryFn: () => paymentAdminApi.getList(query),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export const usePaymentSummaryQuery = (
  query: PaymentSummaryQuery,
  enabled = true,
) => {
  return useQuery({
    queryKey: adminPaymentKeys.summary(query),
    queryFn: () => paymentAdminApi.getSummary(query),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export const useRecheckPaymentMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => paymentAdminApi.recheck(id),
    onSettled: () =>
      Promise.all(
        [adminPaymentKeys.all, adminAccountKeys.all].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      ),
  })
}
