import { forecastQuestionApiRequest } from '@/api-requests'
import { ForecastQuestionQueryType } from '@/types'
import { useQuery } from '@tanstack/react-query'
import { forecastQuestionKeys } from './query-keys'

export const useForecastQuestionListQuery = ({
  enabled = false,
  params,
}: {
  enabled: boolean
  params: ForecastQuestionQueryType
}) => {
  return useQuery({
    queryKey: forecastQuestionKeys.list(params),
    queryFn: () => forecastQuestionApiRequest.getList(params),
    enabled,
  })
}

export const useForecastQuestionQuery = (id: string) => {
  return useQuery({
    queryKey: forecastQuestionKeys.detail(id),
    queryFn: () => forecastQuestionApiRequest.getById(id),
    enabled: !!id,
  })
}
