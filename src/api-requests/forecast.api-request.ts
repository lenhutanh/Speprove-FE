import { apiClient } from '@/lib/api-client'
import { ApiResponse, ForecastQueryType, ForecastType } from '@/types'

const forecastApiRequest = {
  getList: (params?: ForecastQueryType) =>
    apiClient.get<ApiResponse<ForecastType[]>>('/v1/forecast', { params }),
  getById: (id: string) =>
    apiClient.get<ApiResponse<ForecastType>>('/v1/forecast/:id', {
      pathParams: { id },
    }),
}

export default forecastApiRequest
