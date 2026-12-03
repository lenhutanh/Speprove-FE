import { apiClient } from '@/lib/api-client'
import {
  ApiResponse,
  ForecastQuestionQueryType,
  ForecastQuestionType,
} from '@/types'

const forecastQuestionApiRequest = {
  getList: (params: ForecastQuestionQueryType) =>
    apiClient.get<ApiResponse<ForecastQuestionType[]>>(
      '/v1/forecast-question',
      { params },
    ),
  getById: (id: string) =>
    apiClient.get<ApiResponse<ForecastQuestionType>>(
      '/v1/forecast-question/:id',
      { pathParams: { id } },
    ),
}

export default forecastQuestionApiRequest
