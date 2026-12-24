import {
  useLearningPathQuery,
  usePaceOptionsQuery,
} from '@/features/learning-path/learning-path.query'
import { studyTime } from '@/features/learning-path/learning-path.util'

/** Tells how long credits last at the rhythm of the learner's goal, null without a goal. */
export function useStudyTime(): (points: number) => string | null {
  const path = useLearningPathQuery().data?.data
  const goal = path?.goal
  const { data } = usePaceOptionsQuery(
    { from: path?.level?.overall, target: goal?.targetBand },
    Boolean(goal),
  )
  const option = data?.data.find(({ pace }) => pace === goal?.pace)

  return (points) =>
    goal && option ? studyTime(points, goal.studyDays.length, option) : null
}
