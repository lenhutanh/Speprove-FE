import {
  CONTENT_DIFFICULTY,
  CONTENT_STATUS,
  DEFAULT_PAGE_SIZE,
  OBJECT_ID_RULE,
  PART2_CATEGORY,
  PART_KIND,
  type PartKind,
} from '@/constants'
import { useQueryParams } from '@/hooks'
import type { QuestionListQuery, QuestionScope } from '../question-bank.type'
import { ALL_FILTER, parsePage } from '../question-bank.util'

const validId = (value?: string) =>
  value && OBJECT_ID_RULE.test(value) ? value : undefined

export const useQuestionFilters = (scope?: QuestionScope) => {
  const { paramsObj, setQueryParams } = useQueryParams()

  const search = paramsObj.search?.trim() || undefined
  const part =
    scope?.part ??
    Object.values(PART_KIND).find((item) => String(item) === paramsObj.part) ??
    PART_KIND.ONE
  const status = Object.values(CONTENT_STATUS).find(
    (item) => item === paramsObj.status,
  )
  const category = Object.values(PART2_CATEGORY).find(
    (item) => item === paramsObj.category,
  )

  const difficulty = Object.values(CONTENT_DIFFICULTY).find(
    (item) => item === paramsObj.difficulty,
  )

  const topicId =
    scope?.part === PART_KIND.ONE
      ? scope.topicId
      : !scope && part === PART_KIND.ONE
        ? validId(paramsObj.topicId)
        : undefined

  const query: QuestionListQuery = {
    part,
    search,
    status,
    category: part === PART_KIND.TWO ? category : undefined,
    difficulty: part === PART_KIND.TWO ? difficulty : undefined,
    topicId,
    parentId: scope?.part === PART_KIND.THREE ? scope.parentId : undefined,
    page: parsePage(paramsObj.page),
    limit: DEFAULT_PAGE_SIZE,
  }

  const setFilter = (
    key: 'status' | 'category' | 'difficulty' | 'topicId',
    value: string,
  ) =>
    setQueryParams(
      { [key]: value === ALL_FILTER ? null : value },
      { replace: true },
    )

  const setPart = (value: PartKind) =>
    setQueryParams({
      part: value,
      category: null,
      difficulty: null,
      topicId: null,
    })

  return {
    query,
    part,
    hasFilter: Boolean(
      search ||
      status ||
      query.category ||
      query.difficulty ||
      (!scope && query.topicId),
    ),
    setFilter,
    setPart,
  }
}
