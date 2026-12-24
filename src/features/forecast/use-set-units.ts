import { PART_GROUP, type Part2Category } from '@/constants'
import { FORECAST_LIMITS } from '@/features/forecast/forecast.constants'
import {
  useForecastQuestionListQuery,
  useForecastTopicListQuery,
} from '@/queries'
import type { ForecastQuestionType } from '@/types'

type CueCard = Extract<ForecastQuestionType, { part: 2 }>

export type SetUnit = {
  /** The link of the topic or cue card to the set, used in URLs */
  id: string
  /** The topic or question itself, used by the practice summary */
  unitId: string
  name: string
  cueCard?: CueCard
}

export const matchesUnit = (
  { name, cueCard }: SetUnit,
  search = '',
  category?: Part2Category,
) =>
  name.toLowerCase().includes(search.trim().toLowerCase()) &&
  (!category || !cueCard || cueCard.category === category)

const ALL = { page: 1, sortOrder: 'asc' } as const

/** The topics of Part 1, or the cue cards of Part 2. A set holds at most 100 of each. */
export function useSetUnits(forecastId: string, isCueCard: boolean) {
  const topics = useForecastTopicListQuery({
    enabled: !isCueCard,
    params: { ...ALL, forecastId, limit: FORECAST_LIMITS.TOPICS_MAX },
  })
  const cueCards = useForecastQuestionListQuery({
    enabled: isCueCard,
    params: {
      ...ALL,
      forecastId,
      part: PART_GROUP.PART2,
      limit: FORECAST_LIMITS.CUE_CARDS_MAX,
    },
  })
  const { isError, refetch } = isCueCard ? cueCards : topics

  const units: SetUnit[] | undefined = isCueCard
    ? cueCards.data?.data
        .filter((card) => card.part === 2)
        .map((card) => ({
          id: card.id,
          unitId: card.questionId,
          name: card.content,
          cueCard: card,
        }))
    : topics.data?.data.map(({ id, name, topic }) => ({
        id,
        name,
        unitId: topic.id,
      }))

  return { units, isError, refetch }
}
