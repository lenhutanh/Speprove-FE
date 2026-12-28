import { BandScore } from '@/components/shared/band-score'
import { Credit } from '@/components/shared/credit'
import type { PathTask } from '@/features/learning-path/learning-path.type'
import { cn } from 'cn'
import { ArrowRight, Check } from 'lucide-react'
import type { ReactNode } from 'react'

function TaskValue({ task }: { task: PathTask }) {
  if (task.result) {
    return (
      <span className='flex items-center gap-1.5'>
        {task.first && (
          <>
            <BandScore value={task.first.result.overall} />
            <ArrowRight
              className='text-muted-foreground size-4'
              aria-label='thành'
            />
          </>
        )}
        <BandScore value={task.result.overall} className='text-lg' />
      </span>
    )
  }
  if (task.done) return 'Đã xong'
  if (task.scoring) return 'Đang chấm'
  const price = task.points > 0 ? <Credit amount={task.points} /> : 'Miễn phí'
  if (!task.first) return price
  return (
    <span>
      Lần trước {task.first.result.overall.toFixed(1)}, {price}
    </span>
  )
}

interface TaskRowProps {
  task: PathTask
  number: number
  name: string
  detail?: string
  /** Opens the answer behind the result */
  action?: ReactNode
}

export default function TaskRow({
  task,
  number,
  name,
  detail,
  action,
}: TaskRowProps) {
  return (
    <li className='flex items-center gap-3.5 border-t py-3'>
      <span
        className={cn(
          'grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold',
          task.done
            ? 'bg-mint-strong text-mint-foreground'
            : 'bg-muted text-foreground',
        )}
      >
        {task.done ? (
          <Check className='size-4' strokeWidth={3} aria-label='Đã xong' />
        ) : (
          number
        )}
      </span>
      <span className='min-w-0 flex-1'>
        <span className='block text-[15px] font-semibold'>{name}</span>
        {detail && (
          <span className='text-muted-foreground line-clamp-2 text-sm'>
            {detail}
          </span>
        )}
      </span>
      <span className='flex shrink-0 flex-col items-end gap-x-3.5 gap-y-1.5 text-sm sm:flex-row sm:items-center'>
        <TaskValue task={task} />
        {action}
      </span>
    </li>
  )
}
