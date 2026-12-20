import { DEFAULT_PAGE_SIZE } from '@/constants'
import { useQueryParams } from '@/hooks'
import {
  VOCABULARY_CEFR,
  VOCABULARY_STATUS,
  VOCABULARY_TYPE,
} from '../vocabulary.constants'
import type { VocabularyListQuery } from '../vocabulary.type'

export const useVocabularyFilters = (questionId?: string) => {
  const { paramsObj, setQueryParams } = useQueryParams()

  const search = paramsObj.search?.trim() || undefined
  const type = Object.values(VOCABULARY_TYPE).find(
    (item) => item === paramsObj.type,
  )
  const cefr = Object.values(VOCABULARY_CEFR).find(
    (item) => item === paramsObj.cefr,
  )
  const status = Object.values(VOCABULARY_STATUS).find(
    (item) => item === paramsObj.status,
  )
  const page = Number(paramsObj.page)

  const query: VocabularyListQuery = {
    questionId,
    search,
    type,
    cefr,
    status,
    page: Number.isInteger(page) && page > 1 ? page : undefined,
    limit: DEFAULT_PAGE_SIZE,
  }

  const setFilter = (key: 'type' | 'cefr' | 'status', value: string) =>
    setQueryParams({ [key]: value === 'ALL' ? null : value }, { replace: true })

  return {
    query,
    hasFilter: Boolean(search || type || cefr || status),
    setFilter,
  }
}
