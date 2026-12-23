import {
  DEFAULT_STATS_DAYS,
  STATS_DAYS,
  type StatsDays,
} from '@/features/analytics/analytics.constants'
import { useQueryParams } from '@/hooks'

export const useAnalyticsParams = () => {
  const { paramsObj, setQueryParams } = useQueryParams()

  return {
    days:
      STATS_DAYS.find((item) => String(item) === paramsObj.days) ??
      DEFAULT_STATS_DAYS,
    setDays: (days: StatsDays) =>
      setQueryParams(
        { days: days === DEFAULT_STATS_DAYS ? null : days },
        { replace: true },
      ),
  }
}
