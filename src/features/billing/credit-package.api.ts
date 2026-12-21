import type {
  AdminCreditPackage,
  CreditPackage,
  CreditPackagePayload,
  SetCreditPackageStatusPayload,
} from '@/features/billing/credit-package.type'
import { apiClient } from '@/lib/api-client'
import { ApiResponse } from '@/types'

const creditPackageApiRequest = {
  getAll: () =>
    apiClient.get<ApiResponse<CreditPackage[]>>('/v1/credit-package'),
}

export const creditPackageAdminApi = {
  getAll: () =>
    apiClient.get<ApiResponse<AdminCreditPackage[]>>('/v1/credit-package/all'),

  create: (body: CreditPackagePayload) =>
    apiClient.post<ApiResponse<AdminCreditPackage>>('/v1/credit-package', body),

  update: (id: string, body: CreditPackagePayload) =>
    apiClient.put<ApiResponse<AdminCreditPackage>>(
      '/v1/credit-package/:id',
      body,
      { pathParams: { id } },
    ),

  setStatus: (id: string, body: SetCreditPackageStatusPayload) =>
    apiClient.put<ApiResponse<AdminCreditPackage>>(
      '/v1/credit-package/:id/status',
      body,
      { pathParams: { id } },
    ),

  remove: (id: string) =>
    apiClient.delete<ApiResponse<null>>('/v1/credit-package/:id', {
      pathParams: { id },
    }),
}

export default creditPackageApiRequest
