'use client'

import { Button } from '@/components/ui/button'
import { nextTask, taskHref } from '@/features/learning-path/learning-path.util'
import { usePathTask } from '@/features/learning-path/use-path-task'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { ChevronLeft } from 'lucide-react'
import SessionSteps from './session-steps'

/** Above a question that was opened from the learning path: the way back and the way on. */
export default function PathTaskBar() {
  const { session, task } = usePathTask()
  const isSent = task?.done || task?.scoring
  const next = session && isSent ? nextTask(session) : undefined
  const isFinished = session?.tasks.every((item) => item.done)

  return (
    <nav
      aria-label='Buổi học của lộ trình'
      className='mb-3 flex min-h-11 shrink-0 items-center justify-between gap-2'
    >
      <Button asChild variant='ghost' size='touch' className='px-2'>
        <Link href={route.learningPath}>
          <ChevronLeft />
          <span className='sr-only sm:not-sr-only'>Về buổi hôm nay</span>
        </Link>
      </Button>
      {session && task && (
        <SessionSteps tasks={session.tasks} currentId={task.id} />
      )}
      <span className='flex justify-end sm:min-w-40'>
        {next ? (
          <Button asChild size='touch'>
            <Link href={taskHref(next)!}>Việc tiếp theo</Link>
          </Button>
        ) : (
          isFinished && (
            <Button asChild size='touch'>
              <Link href={route.learningPath}>Xong buổi {session?.order}</Link>
            </Button>
          )
        )}
      </span>
    </nav>
  )
}
