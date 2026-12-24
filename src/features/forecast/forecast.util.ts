import { MONTHS_PER_QUARTER } from '@/features/forecast/forecast.constants'
import route from '@/routes'
import type { ForecastSummaryType } from '@/types'

type Quarter = { quarter: number; year: number }

const firstMonth = (quarter: number) => (quarter - 1) * MONTHS_PER_QUARTER + 1

export const quarterTitle = ({ quarter, year }: Quarter) =>
  `Quý ${quarter}, ${year}`

export const quarterMonths = ({ quarter }: Quarter) =>
  `Tháng ${firstMonth(quarter)} đến tháng ${firstMonth(quarter) + MONTHS_PER_QUARTER - 1}`

export const isCurrentQuarter = (
  { quarter, year }: Quarter,
  today = new Date(),
) =>
  today.getFullYear() === year &&
  Math.floor(today.getMonth() / MONTHS_PER_QUARTER) + 1 === quarter

export const newestFirst = (a: Quarter, b: Quarter) =>
  b.year - a.year || b.quarter - a.quarter

type ForecastRef = Pick<ForecastSummaryType, 'id' | 'slug'>

export const forecastHref = (
  { id, slug }: ForecastRef,
  query?: Record<string, string>,
) => {
  const path = `${route.forecast}/${slug}.${id}`
  return query ? `${path}?${new URLSearchParams(query)}` : path
}

export const practiceHref = (
  forecastSlug: string,
  forecastQuestionId: string,
) => `${route.forecast}/${forecastSlug}/practice/${forecastQuestionId}`

export const forecastTopicHref = (forecastId: string, linkId: string) =>
  `${route.adminForecasts}/${forecastId}/topics/${linkId}`

export const forecastCueCardHref = (forecastId: string, linkId: string) =>
  `${route.adminForecasts}/${forecastId}/cue-cards/${linkId}`
