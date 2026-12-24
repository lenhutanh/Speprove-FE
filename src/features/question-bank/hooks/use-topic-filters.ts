import {
  CONTENT_DIFFICULTY,
  CONTENT_STATUS,
  DEFAULT_PAGE_SIZE,
} from '@/constants'
import { useQueryParams } from '@/hooks'
import type { TopicListQuery } from '../question-bank.type'
import { ALL_FILTER, parsePage } from '../question-bank.util'

export const useTopicFilters = () => {
  const { paramsObj, setQueryParams } = useQueryParams()

  const search = paramsObj.search?.trim() || undefined
  const status = Object.values(CONTENT_STATUS).find(
    (item) => item === paramsObj.status,
  )

  const difficulty = Object.values(CONTENT_DIFFICULTY).find(
    (item) => item === paramsObj.difficulty,
  )

  const query: TopicListQuery = {
    search,
    status,
    difficulty,
    page: parsePage(paramsObj.page),
    limit: DEFAULT_PAGE_SIZE,
  }

  const setFilter = (key: 'status' | 'difficulty', value: string) =>
    setQueryParams(
      { [key]: value === ALL_FILTER ? null : value },
      { replace: true },
    )

  return {
    query,
    hasFilter: Boolean(search || status || difficulty),
    setFilter,
  }
}
