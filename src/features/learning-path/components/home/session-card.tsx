'use client'

import { Credit } from '@/components/shared/credit'
import { Button } from '@/components/ui/button'
import type { Criterion } from '@/features/learning-path/learning-path.constants'
import type { PathSession } from '@/features/learning-path/learning-path.type'
import {
  describeTask,
  nextTask,
  taskHref,
} from '@/features/learning-path/learning-path.util'
import { Link } from '@/i18n/navigation'
import { cn } from 'cn'
import { ChevronDown } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import TaskRow from '../task-row'

interface SessionCardProps {
  title: string
  /** Why these tasks, in one sentence */
  reason?: string
  session: PathSession
  focus: Criterion | undefined
  /** Below the tasks, in place of the start button */
  action?: ReactNode
}

export default function SessionCard({
  title,
  reason,
  session,
  focus,
  action,
}: SessionCardProps) {
  const [isOpen, setIsOpen] = useState(false)
  const contentId = useId()
  const { tasks, minutes, points, order } = session
  const next = nextTask(session)
  const hasStarted = tasks.some((task) => task.done || task.scoring)

  return (
    <section className='bg-card flex flex-col gap-3.5 rounded-2xl border p-4 lg:rounded-xl lg:px-6 lg:py-5.5'>
      <div className='flex items-center justify-between gap-2'>
        <div className='lg:flex lg:flex-1 lg:items-baseline lg:justify-between'>
          <h2 className='text-lg font-bold lg:text-xl'>{title}</h2>
          <p className='text-muted-foreground text-sm'>
            {tasks.length} việc, {minutes} phút, <Credit amount={points} />
          </p>
        </div>
        <Button
          variant='ghost'
          size='touch'
          aria-expanded={isOpen}
          aria-controls={contentId}
          onClick={() => setIsOpen(!isOpen)}
          className='text-primary px-2 text-sm lg:hidden'
        >
          {isOpen ? 'Thu gọn' : 'Xem các việc'}
          <ChevronDown className={cn(isOpen && 'rotate-180')} />
        </Button>
      </div>
      <div
        id={contentId}
        className={cn(
          'max-h-[45svh] overflow-y-auto lg:block lg:max-h-none',
          !isOpen && 'hidden',
        )}
      >
        {reason && <p className='pb-3.5 text-[15px]'>{reason}</p>}
        <ol>
          {tasks.map((task, index) => (
            <TaskRow
              key={task.id}
              task={task}
              number={index + 1}
              {...describeTask(task, session, focus)}
            />
          ))}
        </ol>
      </div>
      {action ??
        (next ? (
          <Button asChild size='xl'>
            <Link href={taskHref(next)!}>
              {hasStarted ? 'Làm tiếp' : 'Bắt đầu'} buổi {order}
            </Link>
          </Button>
        ) : (
          tasks.some((task) => task.scoring) && (
            <Button size='xl' disabled>
              Đang chấm câu vừa rồi
            </Button>
          )
        ))}
    </section>
  )
}
