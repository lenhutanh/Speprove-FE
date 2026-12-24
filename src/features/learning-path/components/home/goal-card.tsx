import { Button } from '@/components/ui/button'
import type {
  PathGoal,
  PathLevel,
} from '@/features/learning-path/learning-path.type'
import { formatDate, parseIsoDate } from '@/utils'

interface GoalCardProps {
  goal: PathGoal
  level: PathLevel | null
  onAdjust: () => void
  /** For a band that was entered, not measured */
  onCheckBand?: () => void
}

export default function GoalCard({
  goal,
  level,
  onAdjust,
  onCheckBand,
}: GoalCardProps) {
  const current = level
    ? `Hiện tại ${level.overall.toFixed(1)}`
    : 'Chưa biết band hiện tại'
  const exam = goal.examDate
    ? `thi ${formatDate(parseIsoDate(goal.examDate))}`
    : 'chưa có ngày thi'

  return (
    <section className='bg-card flex flex-wrap items-center justify-between gap-2.5 rounded-xl border px-6 py-4.5'>
      <div>
        <h2 className='text-lg font-bold'>
          Mục tiêu {goal.targetBand.toFixed(1)}
        </h2>
        <p className='text-muted-foreground text-sm'>
          {current}, {exam}
        </p>
      </div>
      <Button
        variant='ghost'
        size='touch'
        className='text-primary px-0 text-[15px] hover:bg-transparent hover:underline'
        onClick={onAdjust}
      >
        Điều chỉnh
      </Button>
      {onCheckBand && (
        <Button variant='link' className='h-11 px-0' onClick={onCheckBand}>
          Đo lại band hiện tại, 7 phút, miễn phí
        </Button>
      )}
    </section>
  )
}
