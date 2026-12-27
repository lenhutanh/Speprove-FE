import { Button } from '@/components/ui/button'
import LevelTestAction from '@/features/learning-path/components/level-test-action'
import type {
  LevelTest,
  PathGoal,
  PathLevel,
} from '@/features/learning-path/learning-path.type'
import {
  LEVEL_TEST_MINUTES,
  LEVEL_TEST_TYPE,
} from '@/features/practice/mock-test.constants'
import { formatDate, parseIsoDate } from '@/utils'

interface GoalCardProps {
  goal: PathGoal
  level: PathLevel | null
  /** The next milestone */
  nextBand: number | undefined
  test: LevelTest | null
  /** The learner can take the test but does not need it: it is offered here only */
  isQuietTest: boolean
  onAdjust: () => void
}

/** Two bands are named only when the learner studies at another one than a test measured. */
function bandFigures(
  { overall, measured, practice, stageScore }: PathLevel,
  nextBand: number | undefined,
): [label: string, band: number][] {
  const isOther = measured !== null && measured !== overall
  return [
    [isOther ? 'Band đang học' : 'Band hiện tại', overall],
    ...(isOther
      ? [['Bài kiểm tra đo được', measured] as [string, number]]
      : []),
    ...(stageScore !== null
      ? [['Điểm chặng vừa rồi', stageScore] as [string, number]]
      : practice !== null
        ? [['Điểm luyện trung bình', practice] as [string, number]]
        : []),
    ...(nextBand !== undefined
      ? [['Mốc kế tiếp', nextBand] as [string, number]]
      : []),
  ]
}

/** What opens a free milestone test: a stage reaching the milestone (early), or finishing the milestone schedule. */
function whatOpensTest(stageScore: number | null, band: number): string {
  const target = band.toFixed(1)
  if (stageScore !== null && stageScore >= band) {
    return 'Xong thêm một chặng nữa là có bài kiểm tra lên mốc miễn phí.'
  }
  const rest =
    stageScore === null ? '' : `, còn thiếu ${(band - stageScore).toFixed(1)}`
  return `Chặng nào đạt ${target} thì mở sớm bài kiểm tra lên mốc miễn phí${rest}, hoặc học hết tiến độ của mốc.`
}

export default function GoalCard({
  goal,
  level,
  nextBand,
  test,
  isQuietTest,
  onAdjust,
}: GoalCardProps) {
  const hasFreeTest =
    test?.kind === LEVEL_TEST_TYPE.MILESTONE && test.points === 0
  const exam = goal.examDate
    ? `Thi ${formatDate(parseIsoDate(goal.examDate))}`
    : 'Chưa có ngày thi'

  return (
    <section className='bg-card flex flex-wrap items-center justify-between gap-2.5 rounded-xl border px-6 py-4.5'>
      <div>
        <h2 className='text-lg font-bold'>
          Mục tiêu {goal.targetBand.toFixed(1)}
        </h2>
        <p className='text-muted-foreground text-sm'>{exam}</p>
      </div>
      <Button
        variant='ghost'
        size='touch'
        className='text-primary px-0 text-[15px] hover:bg-transparent hover:underline'
        onClick={onAdjust}
      >
        Điều chỉnh
      </Button>
      {level && (
        <dl className='w-full space-y-1 text-[15px]'>
          {bandFigures(level, nextBand).map(([label, band]) => (
            <div key={label} className='flex justify-between gap-3'>
              <dt className='text-muted-foreground'>{label}</dt>
              <dd className='font-semibold tabular-nums'>{band.toFixed(1)}</dd>
            </div>
          ))}
        </dl>
      )}
      {level && nextBand !== undefined && !hasFreeTest && (
        <p className='text-muted-foreground w-full text-sm'>
          {whatOpensTest(level.stageScore, nextBand)}
        </p>
      )}
      {test && isQuietTest && (
        <LevelTestAction
          test={test}
          startLabel={
            test.kind === LEVEL_TEST_TYPE.PLACEMENT
              ? `Đo lại band hiện tại, ${LEVEL_TEST_MINUTES.placement} phút, miễn phí`
              : 'Thi lại bài lên mốc'
          }
          variant='link'
          className='h-11 px-0'
        />
      )}
    </section>
  )
}
