import { FORECAST_STATUS, type Part2Category } from '@/constants'
import type { ForecastStatus } from '@/types'

export const FORECAST_LIMITS = {
  NAME_MIN: 1,
  NAME_MAX: 150,
  DESCRIPTION_MAX: 1000,
  QUARTER_MIN: 1,
  QUARTER_MAX: 3,
  YEAR_MIN: 2020,
  YEARS_AHEAD_MAX: 1,
  TOPICS_MAX: 100,
  QUESTIONS_PER_TOPIC_MIN: 1,
  QUESTIONS_PER_TOPIC_MAX: 20,
  CUE_CARDS_MAX: 100,
  PART3_PER_CUE_CARD_MIN: 1,
  PART3_PER_CUE_CARD_MAX: 20,
  TOPIC_NAME_MAX: 100,
  QUESTION_CONTENT_MAX: 1000,
  BULLET_MAX: 200,
  BULLETS_MAX: 10,
} as const

export const MONTHS_PER_QUARTER = 4

export const CUE_CARD_CATEGORY_LABELS: Record<Part2Category, string> = {
  PERSON: 'Người',
  PLACE: 'Nơi chốn',
  OBJECT: 'Đồ vật',
  EVENT: 'Sự kiện',
  ACTIVITY: 'Hoạt động',
  FAVOURITE: 'Yêu thích',
}

export const FORECAST_PERIOD_STATUS = {
  CURRENT: 'CURRENT',
  OUTDATED: 'OUTDATED',
  MISSING: 'MISSING',
} as const

export const latestForecastYear = () =>
  new Date().getFullYear() + FORECAST_LIMITS.YEARS_AHEAD_MAX

export const FORECAST_STATUS_FLOW: Record<
  ForecastStatus,
  readonly ForecastStatus[]
> = {
  [FORECAST_STATUS.DRAFT]: [FORECAST_STATUS.PUBLISHED],
  [FORECAST_STATUS.PUBLISHED]: [FORECAST_STATUS.ARCHIVED],
  [FORECAST_STATUS.ARCHIVED]: [FORECAST_STATUS.PUBLISHED],
}

export const FORECAST_STATUS_LABELS: Record<ForecastStatus, string> = {
  [FORECAST_STATUS.DRAFT]: 'Bản nháp',
  [FORECAST_STATUS.PUBLISHED]: 'Đã xuất bản',
  [FORECAST_STATUS.ARCHIVED]: 'Lưu trữ',
}

export const FORECAST_STATUS_TRANSITION_LABELS: Record<ForecastStatus, string> =
  {
    [FORECAST_STATUS.DRAFT]: 'Chuyển về nháp',
    [FORECAST_STATUS.PUBLISHED]: 'Xuất bản',
    [FORECAST_STATUS.ARCHIVED]: 'Lưu trữ',
  }
