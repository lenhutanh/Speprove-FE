import { BandScore } from '@/components/shared/band-score'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import TaskRow from '@/features/learning-path/components/task-row'
import {
  SESSION_STATE,
  type Criterion,
  type SessionState,
} from '@/features/learning-path/learning-path.constants'
import type {
  HistorySession,
  PathTask,
} from '@/features/learning-path/learning-path.type'
import {
  describeTask,
  sessionName,
  weekdayName,
} from '@/features/learning-path/learning-path.util'
import { bestTask } from '@/features/learning-path/progress.util'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { cn } from 'cn'
import { ChevronDown } from 'lucide-react'

export type OpenedAnswer = { attemptId: string; question: string }

const STATE_BADGES: Record<SessionState, { label: string; className: string }> =
  {
    DONE: {
      label: 'Xong',
      className: 'bg-mint-strong text-mint-foreground',
    },
    STARTED: { label: 'Dở dang', className: 'bg-sun text-sun-foreground' },
    MISSED: { label: 'Lỡ', className: 'bg-muted text-foreground' },
    OPEN: { label: 'Đang chờ', className: 'bg-muted text-foreground' },
  }

function SessionNote({ session }: { session: HistorySession }) {
  const { state, tasks, minutes } = session
  if (state === SESSION_STATE.MISSED) return 'Không sao, tuần sau đi tiếp'
  if (state === SESSION_STATE.OPEN)
    return `${sessionName(session)}, ${minutes} phút`
  if (tasks.length === 0) return sessionName(session)

  const done = tasks.filter((task) => task.done).length
  const best = bestTask(session)
  return (
    <>
      {state === SESSION_STATE.STARTED && `${done} trên `}
      {tasks.length} câu
      {best && (
        <>
          , tốt nhất <BandScore value={best.result?.overall} /> ở{' '}
          {best.part === 2 ? 'cue card' : `Part ${best.part}`}
        </>
      )}
    </>
  )
}

interface DiarySessionProps {
  session: HistorySession
  focus: Criterion | undefined
  onOpenAnswer: (answer: OpenedAnswer) => void
}

export default function DiarySession({
  session,
  focus,
  onOpenAnswer,
}: DiarySessionProps) {
  const { date, state, tasks } = session
  const { label, className } = STATE_BADGES[state]
  const hasResults =
    tasks.length > 0 &&
    (state === SESSION_STATE.DONE || state === SESSION_STATE.STARTED)

  const openButton = ({
    attemptId,
    mockTestId,
    result,
    question,
  }: PathTask) => {
    if (!result) return undefined
    if (mockTestId) {
      return (
        <Button asChild variant='outline' size='touch'>
          <Link href={`${route.mockTest}/${mockTestId}`}>Xem bài</Link>
        </Button>
      )
    }
    return (
      attemptId && (
        <Button
          variant='outline'
          size='touch'
          onClick={() =>
            onOpenAnswer({ attemptId, question: question?.content ?? '' })
          }
        >
          Xem bài
        </Button>
      )
    )
  }

  const row = (
    <>
      <strong className='w-21 shrink-0 font-semibold'>
        {weekdayName(date)}
      </strong>
      <Badge className={cn('rounded-lg px-2.5 py-1 text-[13px]', className)}>
        {label}
      </Badge>
      <span className='flex-[1_1_11rem]'>
        <SessionNote session={session} />
      </span>
    </>
  )
  const rowClass =
    'flex w-full flex-wrap items-center gap-x-3.5 gap-y-1.5 py-3 text-left text-[15px]'

  if (!hasResults) return <li className={cn(rowClass, 'border-t')}>{row}</li>

  return (
    <Collapsible asChild>
      <li className='border-t'>
        <CollapsibleTrigger className='group flex w-full items-center gap-2'>
          <span className={rowClass}>{row}</span>
          <ChevronDown
            aria-hidden
            className='text-muted-foreground size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180'
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ol className='pb-1.5 sm:pl-4'>
            {tasks.map((task, index) => (
              <TaskRow
                key={task.id}
                task={task}
                number={index + 1}
                {...describeTask(task, session, focus)}
                action={openButton(task)}
              />
            ))}
          </ol>
        </CollapsibleContent>
      </li>
    </Collapsible>
  )
}
