import { Credit } from '@/components/shared/credit'
import { Button } from '@/components/ui/button'
import { LONGEST_SESSION_MINUTES } from '@/features/learning-path/learning-path.constants'
import type {
  PathSession,
  PathTask,
} from '@/features/learning-path/learning-path.type'
import {
  describeTask,
  groupByUnit,
  nextTask,
  questionHref,
  sessionName,
  taskHref,
} from '@/features/learning-path/learning-path.util'
import { Link } from '@/i18n/navigation'
import type { ReactNode } from 'react'
import TaskRow from '../task-row'
import SessionFrame from './session-frame'

function AnsweredAction({
  task: { id, question, attemptId, result, points },
  band,
}: {
  task: PathTask
  band: number | undefined
}) {
  if (!question || !attemptId || !result) return null
  const isBelow = band !== undefined && result.overall < band
  const href = questionHref(question, id, isBelow ? undefined : attemptId)
  if (!href) return null
  return (
    <Button
      asChild
      variant={isBelow ? 'outline' : 'link'}
      size='touch'
      className={isBelow ? undefined : 'px-0'}
    >
      <Link href={href}>
        {isBelow ? (
          <>
            Nói lại <Credit amount={points} />
          </>
        ) : (
          'Xem lại'
        )}
      </Link>
    </Button>
  )
}

interface SessionCardProps {
  title: string
  session: PathSession
  /** The learning band: a question below it is worth repeating */
  band: number | undefined
  /** Below the questions, in place of the start button */
  action?: ReactNode
}

/** A session with its questions: the one to do now, or a finished one with its results. */
export default function SessionCard({
  title,
  session,
  band,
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
            {tasks.length} câu,{' '}
            {minutes >= LONGEST_SESSION_MINUTES && 'tối đa '}
            {minutes} phút, <Credit amount={points} />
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
        <div className='grid gap-3'>
          {groupByUnit(tasks).map(({ title: unit, tasks: ofUnit }) => (
            <div key={ofUnit[0].id}>
              {unit && <h3 className='pb-2 text-[15px] font-bold'>{unit}</h3>}
              <ol aria-label={unit ?? undefined}>
                {ofUnit.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    number={tasks.indexOf(task) + 1}
                    action={<AnsweredAction task={task} band={band} />}
                    {...(unit
                      ? { name: task.question?.content ?? '' }
                      : describeTask(task, session, undefined))}
                  />
                ))}
              </ol>
            </div>
          ))}
        </div>
      ) : (
        <p className='text-[15px]'>Buổi này không có câu nào cần làm.</p>
      )}
    </SessionFrame>
  )
}
