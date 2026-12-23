import {
  AdminPayment,
  AdminPaymentListQuery,
  CreatePaymentType,
  PaymentRecheck,
  PaymentResponse,
  PaymentSummary,
  PaymentSummaryQuery,
} from '@/features/billing/payment.type'
import { apiClient } from '@/lib/api-client'
import { ApiResponse } from '@/types'

const paymentApiRequest = {
  create: (body: CreatePaymentType) =>
    apiClient.post<ApiResponse<PaymentResponse>>('/v1/payment', body),
  getById: (id: string) =>
    apiClient.get<ApiResponse<PaymentResponse>>('/v1/payment/:id', {
      pathParams: { id },
    }),
}

export const paymentAdminApi = {
  getList: (query: AdminPaymentListQuery) =>
    apiClient.get<ApiResponse<AdminPayment[]>>('/v1/payment/all', {
      params: query,
    }),
  getSummary: (query: PaymentSummaryQuery) =>
    apiClient.get<ApiResponse<PaymentSummary>>('/v1/payment/summary', {
      params: query,
    }),
  recheck: (id: string) =>
    apiClient.post<ApiResponse<PaymentRecheck>>(
      '/v1/payment/:id/recheck',
      undefined,
      { pathParams: { id } },
    ),
}

export default paymentApiRequest
