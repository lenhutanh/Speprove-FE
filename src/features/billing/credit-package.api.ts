import { CreditPackage } from '@/features/billing/credit-package.type'
import { apiClient } from '@/lib/api-client'
import { ApiResponse } from '@/types'

const creditPackageApiRequest = {
  getAll: () =>
    apiClient.get<ApiResponse<CreditPackage[]>>('/v1/credit-package'),
}

export default creditPackageApiRequest
