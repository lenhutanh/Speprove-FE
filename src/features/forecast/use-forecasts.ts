import { newestFirst } from '@/features/forecast/forecast.util'
import { useForecastListQuery } from '@/queries'

const LIST_PARAMS = { page: 1, limit: 100, sortOrder: 'desc' } as const

/** All question sets, the newest one apart from the others. */
export function useForecasts() {
  const { data, isError, refetch } = useForecastListQuery({
    enabled: true,
    params: LIST_PARAMS,
  })
  const [latest, ...older] = [...(data?.data ?? [])].sort(newestFirst)

  return { isLoaded: Boolean(data), latest, older, isError, refetch }
}
