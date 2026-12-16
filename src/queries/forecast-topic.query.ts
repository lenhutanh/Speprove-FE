import { forecastTopicApiRequest } from '@/api-requests'
import { ForecastTopicQueryType } from '@/types'
import { useQuery } from '@tanstack/react-query'
import { forecastTopicKeys } from './query-keys'

export const useForecastTopicListQuery = ({
  enabled = false,
  params,
  placeholderData,
}: {
  params: ForecastTopicQueryType
  enabled: boolean
  placeholderData?: (prev: any) => any
}) => {
  return useQuery({
    queryKey: forecastTopicKeys.list(params),
    queryFn: () => forecastTopicApiRequest.getList(params),
    enabled,
    placeholderData,
  })
}

export const useForecastTopicQuery = (id: string) => {
  return useQuery({
    queryKey: forecastTopicKeys.detail(id),
    queryFn: () => forecastTopicApiRequest.getById(id),
  })
}
