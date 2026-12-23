import { PART_GROUP } from '@/constants'
import { FORECAST_LIMITS } from '@/features/forecast/forecast.constants'
import { useForecastQuestionListQuery } from '@/queries'

interface UnitQuestionsOptions {
  forecastId: string
  /** The link of a Part 1 topic to the set */
  topicLinkId?: string
  /** The question of a cue card, for the Part 3 questions that go with it */
  cueCardId?: string
}

/** All questions of one topic, or all Part 3 questions of one cue card, in order. */
export function useUnitQuestions({
  forecastId,
  topicLinkId,
  cueCardId,
}: UnitQuestionsOptions) {
  return useForecastQuestionListQuery({
    enabled: Boolean(topicLinkId ?? cueCardId),
    params: {
      forecastId,
      page: 1,
      limit: FORECAST_LIMITS.QUESTIONS_PER_TOPIC_MAX,
      sortOrder: 'asc',
      ...(cueCardId
        ? { part: PART_GROUP.PART3, parentId: cueCardId }
        : { part: PART_GROUP.PART1, forecastTopicId: topicLinkId }),
    },
  })
}
