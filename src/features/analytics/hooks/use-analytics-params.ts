import { OBJECT_ID_RULE, PART_KIND, type PartKind } from '@/constants'
import {
  DEFAULT_STATS_DAYS,
  STATS_DAYS,
  type StatsDays,
} from '@/features/analytics/analytics.constants'
import { useQueryParams } from '@/hooks'

export const useAnalyticsParams = () => {
  const { paramsObj, setQueryParams } = useQueryParams()
  const rawForecast = paramsObj.forecast

  return {
    days:
      STATS_DAYS.find((item) => String(item) === paramsObj.days) ??
      DEFAULT_STATS_DAYS,
    setDays: (days: StatsDays) =>
      setQueryParams(
        { days: days === DEFAULT_STATS_DAYS ? null : days },
        { replace: true },
      ),
    forecastId:
      rawForecast && OBJECT_ID_RULE.test(rawForecast) ? rawForecast : undefined,
    setForecastId: (forecastId: string | null) =>
      setQueryParams({ forecast: forecastId }, { replace: true }),
    part:
      Object.values(PART_KIND).find(
        (item) => String(item) === paramsObj.part,
      ) ?? PART_KIND.ONE,
    setPart: (part: PartKind) =>
      setQueryParams(
        { part: part === PART_KIND.ONE ? null : part },
        { replace: true },
      ),
  }
}
