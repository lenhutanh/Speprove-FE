import type {
  PricingRule,
  UpdatePricingPayload,
} from '@/features/billing/pricing.type'
import { apiClient } from '@/lib/api-client'
import { ApiResponse } from '@/types'

const pricingApiRequest = {
  getAll: () => apiClient.get<ApiResponse<PricingRule[]>>('/v1/pricing'),
}

export const pricingAdminApi = {
  update: (id: string, body: UpdatePricingPayload) =>
    apiClient.put<ApiResponse<PricingRule>>('/v1/pricing/:id', body, {
      pathParams: { id },
    }),
}

export default pricingApiRequest
