import { DEFAULT_PAGE_SIZE } from '@/constants'
import { parsePage } from '@/features/question-bank/question-bank.util'
import { useQueryParams } from '@/hooks'
import {
  VOCABULARY_CEFR,
  VOCABULARY_STATUS,
  VOCABULARY_TYPE,
} from '../vocabulary.constants'
import type { VocabularyListQuery } from '../vocabulary.type'

export const WORD_FILTER_KEYS = ['search', 'type', 'cefr', 'status'] as const

export const useVocabularyFilters = (): VocabularyListQuery => {
  const { paramsObj } = useQueryParams()

  return {
    search: paramsObj.search?.trim() || undefined,
    type: Object.values(VOCABULARY_TYPE).find(
      (item) => item === paramsObj.type,
    ),
    cefr: Object.values(VOCABULARY_CEFR).find(
      (item) => item === paramsObj.cefr,
    ),
    status: Object.values(VOCABULARY_STATUS).find(
      (item) => item === paramsObj.status,
    ),
    page: parsePage(paramsObj.page),
    limit: DEFAULT_PAGE_SIZE,
  }
}
