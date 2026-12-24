import type { ContentDifficulty, Part2Category, PartKind } from '@/constants'
import type { FORECAST_PERIOD_STATUS } from '@/features/forecast/forecast.constants'
import type { ForecastStatus } from '@/types'

export interface ForecastAdminListQuery {
  page?: number
  limit?: number
  search?: string
  status?: ForecastStatus
  year?: number
}

export interface CreateForecastPayload {
  quarter: number
  year: number
  description?: string
  thumbnailId?: string
}

export interface UpdateForecastPayload {
  name?: string
  description?: string
  thumbnailId?: string | null
  quarter?: number
  year?: number
}

export interface SetForecastStatusPayload {
  status: ForecastStatus
}

export interface ImportForecastPayload {
  quarter: number
  year: number
  part1: {
    topicName: string
    difficulty?: ContentDifficulty
    questions: string[]
  }[]
  part23: {
    cueCard: string
    category: Part2Category
    difficulty?: ContentDifficulty
    bullets: string[]
    part3Questions: string[]
  }[]
}

export interface ImportTopicsPayload {
  topics: string[]
}

export interface ImportQuestionsPayload {
  forecastId: string
  part: PartKind
  questionIds: string[]
  forecastTopicId?: string
}

export type ForecastPeriod = { quarter: number; year: number }

export type ForecastPeriodStatus = {
  status: (typeof FORECAST_PERIOD_STATUS)[keyof typeof FORECAST_PERIOD_STATUS]
  current: ForecastPeriod
  published: ForecastPeriod | null
}
