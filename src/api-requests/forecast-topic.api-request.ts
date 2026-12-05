import { apiClient } from '@/lib/api-client'
import { ApiResponse, ForecastTopicQueryType, ForecastTopicType } from '@/types'

const forecastTopicApiRequest = {
  getList: (params: ForecastTopicQueryType) =>
    apiClient.get<ApiResponse<ForecastTopicType[]>>('/v1/forecast-topic', {
      params,
    }),
  getById: (id: string) =>
    apiClient.get<ApiResponse<ForecastTopicType>>('/v1/forecast-topic/:id', {
      pathParams: { id },
    }),
}

export default forecastTopicApiRequest
