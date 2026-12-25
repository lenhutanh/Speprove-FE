import { Credit } from '@/components/shared/credit'
import { Button } from '@/components/ui/button'
import { TASK_TYPE } from '@/features/learning-path/learning-path.constants'
import type {
  PathSession,
  PathTask,
} from '@/features/learning-path/learning-path.type'
import {
  describeTask,
  nextTask,
  sessionName,
  taskHref,
} from '@/features/learning-path/learning-path.util'
import { Link } from '@/i18n/navigation'
import type { ReactNode } from 'react'
import TaskRow from '../task-row'
import SessionFrame from './session-frame'
import SwapButton from './swap-button'

const canSwap = ({ type, done, scoring }: PathTask) =>
  type === TASK_TYPE.ANSWER && !done && !scoring

interface SessionCardProps {
  title: string
  session: PathSession
  /** Below the questions, in place of the start button */
  action?: ReactNode
}

/** A session with its questions: the one to do now, or a finished one with its results. */
export default function SessionCard({
  title,
  session,
  action,
}: SessionCardProps) {
  const { tasks, minutes, points } = session
  const next = nextTask(session)
  const hasStarted = tasks.some((task) => task.done || task.scoring)
  const name = sessionName(session)

  return (
    <SessionFrame
      title={title}
      summary={
        tasks.length > 0 && (
          <>
            {tasks.length} câu, {minutes} phút, <Credit amount={points} />
          </>
        )
      }
      toggleLabel='Xem các câu'
      action={
        action ??
        (next ? (
          <Button asChild size='xl'>
            <Link href={taskHref(next)!}>
              {hasStarted ? 'Làm tiếp' : 'Bắt đầu'} {name.toLowerCase()}
            </Link>
          </Button>
        ) : (
          tasks.some((task) => task.scoring) && (
            <Button size='xl' disabled>
              Đang chấm câu vừa rồi
            </Button>
          )
        ))
      }
    >
      {tasks.length > 0 ? (
        <ol>
          {tasks.map((task, index) => (
            <TaskRow
              key={task.id}
              task={task}
              number={index + 1}
              {...describeTask(task, session, undefined)}
              // A session that is only looked at has its own action
              action={
                !action && canSwap(task) && <SwapButton taskId={task.id} />
              }
            />
          ))}
        </ol>
      ) : (
        <p className='text-[15px]'>Buổi này không có câu nào cần làm.</p>
      )}
    </SessionFrame>
  )
}
