import {
  CreditLogItem,
  CreditLogQueryParams,
} from '@/features/billing/credit-log.type'
import { apiClient } from '@/lib/api-client'
import { ApiResponse } from '@/types'

const creditLogApiRequest = {
  getList: (params?: CreditLogQueryParams) =>
    apiClient.get<ApiResponse<CreditLogItem[]>>('/v1/credit-log', { params }),
}

export default creditLogApiRequest
