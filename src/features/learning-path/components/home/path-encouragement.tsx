import { ENCOURAGEMENT } from '@/features/learning-path/learning-path.constants'
import type { LearningPath } from '@/features/learning-path/learning-path.type'
import { currentMilestone } from '@/features/learning-path/learning-path.util'

function lineOf(path: LearningPath): string | null {
  switch (path.encouragement) {
    case ENCOURAGEMENT.NEAR_MILESTONE: {
      const band = currentMilestone(path)?.band
      const { stageScore = null, practice = null } = path.level ?? {}
      const score = stageScore ?? practice
      const name = stageScore === null ? 'Điểm luyện' : 'Điểm chặng'
      return band && score
        ? `${name} của bạn đang ${score.toFixed(1)}, gần mốc ${band.toFixed(1)} rồi!`
        : null
    }
    case ENCOURAGEMENT.LAST_SESSION:
      return 'Chỉ còn một buổi nữa là xong chặng này!'
    default:
      return null
  }
}

/** One line at most. It speaks of the score that the page shows: only a test gives a band. */
export default function PathEncouragement({ path }: { path: LearningPath }) {
  const line = lineOf(path)
  return line && <p className='text-foreground font-semibold'>{line}</p>
}
