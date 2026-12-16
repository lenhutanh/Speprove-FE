import { PART_GROUP } from '@/constants'
import { forecastQuestionQuerySchema } from '@/validations'
import z from 'zod'
import type { ForecastSummaryType } from './forecast.type'
import type { TopicType } from './topic.type'

export type ForecastQuestionQueryType = z.infer<
  typeof forecastQuestionQuerySchema
> & {
  forecastId: string
  forecastTopicId?: string
  part?: (typeof PART_GROUP)[keyof typeof PART_GROUP]
  parentId?: string
  category?: string
}

type BaseForecastQuestion = {
  id: string
  forecast: ForecastSummaryType
  forecastTopicId?: string
  forecastTopic?: ForecastTopicSummaryType | null
  questionId: string
  order: number
  content: string
  practicedAt?: string | null
  band?: number | string | null
  prev?: { id: string; content: string } | null
  next?: { id: string; content: string } | null
}

export type ForecastTopicSummaryType = {
  id: string
  topic: TopicType
}

export type ForecastQuestionParentType = {
  id: string | null
  questionId: string
  content: string
  part: 2
  category: string
}

export type ForecastQuestionType = BaseForecastQuestion &
  (
    | {
        part: 1
      }
    | {
        part: 2
        category: string
        bulletPoints: string[]
        part3Count?: number
      }
    | {
        part: 3
        parentId?: string
        parent?: ForecastQuestionParentType
      }
  )
