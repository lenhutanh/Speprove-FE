import type { ContentStatus, Part2Category, PartKind } from '@/constants'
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
    questions: string[]
  }[]
  part23: {
    cueCard: string
    category: Part2Category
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

export interface BankTopicItem {
  id: string
  name: string
  slug: string
  status: ContentStatus
}

export interface BankQuestionItem {
  id: string
  content: string
  part: PartKind
  topicId?: string | { id: string; name: string }
  parentId?: string | { id: string; content: string }
  category?: Part2Category
  bulletPoints?: string[]
  status: ContentStatus
}

export interface BankTopicQuery {
  page?: number
  limit?: number
  search?: string
  status?: ContentStatus
}

export interface BankQuestionQuery {
  page?: number
  limit?: number
  search?: string
  part?: PartKind
  topicId?: string
  parentId?: string
  category?: Part2Category
  status?: ContentStatus
}
