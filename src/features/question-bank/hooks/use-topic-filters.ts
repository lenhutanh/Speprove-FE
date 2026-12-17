import { CONTENT_STATUS, DEFAULT_PAGE_SIZE } from '@/constants'
import { useQueryParams } from '@/hooks'
import type { TopicListQuery } from '../question-bank.type'
import { ALL_FILTER, parsePage } from '../question-bank.util'

export const useTopicFilters = () => {
  const { paramsObj, setQueryParams } = useQueryParams()

  const search = paramsObj.search?.trim() || undefined
  const status = Object.values(CONTENT_STATUS).find(
    (item) => item === paramsObj.status,
  )

  const query: TopicListQuery = {
    search,
    status,
    page: parsePage(paramsObj.page),
    limit: DEFAULT_PAGE_SIZE,
  }

  const setStatus = (value: string) =>
    setQueryParams(
      { status: value === ALL_FILTER ? null : value },
      { replace: true },
    )

  return { query, hasFilter: Boolean(search || status), setStatus }
}
