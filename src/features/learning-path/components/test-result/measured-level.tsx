import { Button } from '@/components/ui/button'
import JourneyRoad from '@/features/learning-path/components/home/journey-road'
import {
  BAND_STEP,
  SPEAKING_BAND,
} from '@/features/learning-path/learning-path.constants'
import type { LearningPath } from '@/features/learning-path/learning-path.type'
import {
  distanceToGoal,
  stageFocus,
} from '@/features/learning-path/learning-path.util'
import type { MockTestResult } from '@/features/practice/mock-test.type'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import CriteriaCards from './criteria-cards'

/** The half band that holds the average before rounding, "5.0–5.5". */
function rangeText(average: number): string {
  const highest = SPEAKING_BAND.MAX - BAND_STEP
  const from = Math.min(highest, Math.floor(average / BAND_STEP) * BAND_STEP)
  return `${from.toFixed(1)}–${(from + BAND_STEP).toFixed(1)}`
}

/** The band that a placement test or a passed milestone test measured. */
export default function MeasuredLevel({
  result,
  questionCount,
  path,
}: {
  result: MockTestResult
  questionCount: number
  path: LearningPath | undefined
}) {
  const overall = result.overall ?? SPEAKING_BAND.MIN

  return (
    <div className='flex flex-col gap-5 py-2 lg:py-6'>
      <section className='bg-mint overflow-hidden rounded-2xl'>
        <div className='space-y-2 px-5 pt-6 lg:px-8 lg:pt-8'>
          <h1 className='text-2xl font-bold tracking-tight text-balance lg:text-4xl'>
            Bạn đang ở khoảng {rangeText(result.average ?? overall)}
          </h1>
          {path?.goal && (
            <p className='text-leaf'>
              {distanceToGoal(overall, path.goal.targetBand)}.
            </p>
          )}
        </div>
        {path?.goal && path.journey && path.journey.milestones.length > 0 ? (
          <JourneyRoad
            milestones={path.journey.milestones}
            targetBand={path.goal.targetBand}
            isCompact
          />
        ) : (
          <div className='h-6 lg:h-8' />
        )}
      </section>

      <CriteriaCards result={result} />

      {path?.step && <p>{stageFocus(path.step.focus, path.level?.overall)}</p>}
      <Button asChild size='xl'>
        <Link href={route.learningPath}>Xem lộ trình của mình</Link>
      </Button>
      <p className='text-muted-foreground text-sm'>
        Đây là ước lượng của AI từ {questionCount} câu trả lời, không phải điểm
        IELTS chính thức.
      </p>
    </div>
  )
}
