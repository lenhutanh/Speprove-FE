import {
  CreatePaymentType,
  PaymentResponse,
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

export default paymentApiRequest
