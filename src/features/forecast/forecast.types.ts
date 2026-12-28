import type { ContentDifficulty, Part2Category, PartKind } from '@/constants'
import type { FORECAST_PERIOD_STATUS } from '@/features/forecast/forecast.constants'
import type {
  ForecastQuestionType,
  ForecastStatus,
  ForecastTopicType,
  ForecastType,
} from '@/types'

/** A topic without a question or a cue card without a Part 3 question is empty */
export interface ForecastContent {
  topics: number
  cueCards: number
  emptyTopics: number
  emptyCueCards: number
}

export type AdminForecastType = ForecastType & { content: ForecastContent }

export type AdminForecastTopicType = ForecastTopicType & {
  difficulty: ContentDifficulty
  questionCount: number
}

export type AdminForecastQuestionType = ForecastQuestionType & {
  difficulty?: ContentDifficulty
}

interface ForecastContentListQuery {
  forecastId: string
  search?: string
  difficulty?: ContentDifficulty
  page?: number
  limit?: number
}

export type ForecastTopicListQuery = ForecastContentListQuery

export interface ForecastQuestionListQuery extends ForecastContentListQuery {
  part: PartKind
  /** The topic of the Part 1 questions, as it is linked to the forecast */
  forecastTopicId?: string
  /** The cue card of the Part 3 questions, as it is in the bank */
  parentId?: string
}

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
    theme?: string
    questions: string[]
  }[]
  part23: {
    cueCard: string
    category: Part2Category
    difficulty?: ContentDifficulty
    theme?: string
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
