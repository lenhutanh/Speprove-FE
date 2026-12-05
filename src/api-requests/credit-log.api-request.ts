import { apiClient } from '@/lib/api-client'
import {
  ApiResponse,
  CreditLogItem,
  CreditLogQueryParams,
  PaginationMeta,
} from '@/types'

const creditLogApiRequest = {
  getList: (params?: CreditLogQueryParams) =>
    apiClient.get<
      ApiResponse<{ data: CreditLogItem[]; pagination: PaginationMeta }>
    >('/v1/credit-log', { params }),
}

export default creditLogApiRequest
