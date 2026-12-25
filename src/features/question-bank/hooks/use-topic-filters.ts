import {
  CONTENT_DIFFICULTY,
  CONTENT_STATUS,
  DEFAULT_PAGE_SIZE,
} from '@/constants'
import { useQueryParams } from '@/hooks'
import type { TopicListQuery } from '../question-bank.type'
import { parsePage, parseThemeFilter } from '../question-bank.util'

export const TOPIC_FILTER_KEYS = [
  'search',
  'status',
  'difficulty',
  'themeId',
] as const

export const useTopicFilters = (): TopicListQuery => {
  const { paramsObj } = useQueryParams()

  return {
    search: paramsObj.search?.trim() || undefined,
    status: Object.values(CONTENT_STATUS).find(
      (item) => item === paramsObj.status,
    ),
    difficulty: Object.values(CONTENT_DIFFICULTY).find(
      (item) => item === paramsObj.difficulty,
    ),
    themeId: parseThemeFilter(paramsObj.themeId),
    page: parsePage(paramsObj.page),
    limit: DEFAULT_PAGE_SIZE,
  }
}
