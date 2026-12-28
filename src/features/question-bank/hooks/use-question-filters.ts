import {
  CONTENT_DIFFICULTY,
  CONTENT_STATUS,
  DEFAULT_PAGE_SIZE,
  PART2_CATEGORY,
  PART_KIND,
  type PartKind,
} from '@/constants'
import { useQueryParams } from '@/hooks'
import type { QuestionListQuery } from '../question-bank.type'
import { parseId, parsePage, parseThemeFilter } from '../question-bank.util'

export const QUESTION_FILTER_KEYS = [
  'search',
  'status',
  'category',
  'difficulty',
  'themeId',
  'topicId',
] as const

export const useQuestionFilters = () => {
  const { paramsObj, setQueryParams } = useQueryParams()

  const part =
    Object.values(PART_KIND).find((item) => String(item) === paramsObj.part) ??
    PART_KIND.ONE
  const isCueCard = part === PART_KIND.TWO

  const query = {
    part,
    search: paramsObj.search?.trim() || undefined,
    status: Object.values(CONTENT_STATUS).find(
      (item) => item === paramsObj.status,
    ),
    category: isCueCard
      ? Object.values(PART2_CATEGORY).find(
          (item) => item === paramsObj.category,
        )
      : undefined,
    difficulty: isCueCard
      ? Object.values(CONTENT_DIFFICULTY).find(
          (item) => item === paramsObj.difficulty,
        )
      : undefined,
    themeId: isCueCard ? parseThemeFilter(paramsObj.themeId) : undefined,
    topicId: part === PART_KIND.ONE ? parseId(paramsObj.topicId) : undefined,
    page: parsePage(paramsObj.page),
    limit: DEFAULT_PAGE_SIZE,
  } satisfies QuestionListQuery

  return {
    query,
    setPart: (value: PartKind) =>
      setQueryParams({
        part: value,
        category: null,
        difficulty: null,
        themeId: null,
        topicId: null,
      }),
    setTopic: (topicId: string | null) =>
      setQueryParams({ topicId }, { replace: true }),
  }
}
