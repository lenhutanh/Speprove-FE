import { apiClient } from '@/lib/api-client'
import { ApiResponse, CreditPackage } from '@/types'

const creditPackageApiRequest = {
  getAll: () =>
    apiClient.get<ApiResponse<CreditPackage[]>>('/v1/credit-package'),
}

export default creditPackageApiRequest
