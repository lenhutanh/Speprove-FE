import { Button } from '@/components/ui/button'
import LevelTestAction from '@/features/learning-path/components/level-test-action'
import type { LevelTest } from '@/features/learning-path/learning-path.type'
import { LEVEL_TEST_TYPE } from '@/features/practice/mock-test.constants'
import type {
  MockTestPartResult,
  MockTestResult,
} from '@/features/practice/mock-test.type'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import CriteriaCards from './criteria-cards'

/** Undefined when all parts have the same score. */
function weakestPart(
  byPart: MockTestPartResult[],
): MockTestPartResult | undefined {
  const scored = byPart
    .filter(({ overall }) => overall !== null)
    .toSorted((a, b) => a.overall! - b.overall!)
  const [lowest] = scored
  return lowest?.overall === scored.at(-1)?.overall ? undefined : lowest
}

interface MilestoneMissedProps {
  result: MockTestResult
  overall: number
  /** The band of the milestone */
  target: number
  /** What the path offers now */
  test: LevelTest | null
}

/** Going on with the stage comes first: one that reaches the milestone opens a new free test. */
export default function MilestoneMissed({
  result,
  overall,
  target,
  test,
}: MilestoneMissedProps) {
  const weakest = weakestPart(result.byPart)

  return (
    <div className='flex flex-col gap-5 py-2 lg:py-6'>
      <section className='bg-mint space-y-2 rounded-2xl px-5 py-6 lg:px-8 lg:py-8'>
        <h1 className='text-2xl font-bold tracking-tight text-balance lg:text-4xl'>
          Lần này bạn được {overall.toFixed(1)}, mốc là {target.toFixed(1)}
        </h1>
        <p className='text-leaf'>
          Còn thiếu {(target - overall).toFixed(1)} band
          {weakest &&
            `, kéo xuống nhiều nhất là Part ${weakest.part} với ${weakest.overall!.toFixed(1)}`}
          . Band đang học của bạn vẫn giữ nguyên.
        </p>
      </section>

      <CriteriaCards result={result} />

      <div className='flex flex-wrap gap-3'>
        <Button asChild size='xl'>
          <Link href={route.learningPath}>Học tiếp</Link>
        </Button>
        {test?.kind === LEVEL_TEST_TYPE.MILESTONE && (
          <LevelTestAction
            test={test}
            startLabel='Thi lại ngay'
            size='xl'
            variant='outline'
          />
        )}
      </div>
      <p className='text-muted-foreground text-sm'>
        Xong thêm một chặng nữa là bạn có một bài kiểm tra lên mốc miễn phí. Đây
        là ước lượng của AI, không phải điểm IELTS chính thức.
      </p>
    </div>
  )
}
