'use client'

import { Button } from '@/components/ui/button'
import { useFinishSessionMutation } from '@/features/learning-path/learning-path.query'
import type { PathSession } from '@/features/learning-path/learning-path.type'
import { taskHref } from '@/features/learning-path/learning-path.util'
import { Link } from '@/i18n/navigation'
import { toast } from 'sonner'
import TaskRow from '../task-row'
import SessionFrame from './session-frame'

/** Nothing to repeat, questions that are due, or only the ones not spoken for longest. */
function reviewLead({ tasks }: PathSession, band: number | undefined): string {
  if (tasks.length === 0) {
    return 'Chưa có câu nào tới lúc ôn. Câu bạn mới nói hôm nay (nếu cần ôn) sẽ hiện từ ngày mai; hôm nay bạn nghỉ một buổi cũng được.'
  }
  const isLow = tasks.some(
    ({ first }) => band !== undefined && first && first.result.overall < band,
  )
  return isLow
    ? 'Mấy câu này điểm còn thấp hơn band của bạn. Luyện lại câu nào tùy bạn, không bắt buộc.'
    : 'Chưa có câu nào tới lúc ôn. Nghỉ một buổi, hoặc nói lại mấy câu đã lâu chưa luyện.'
}

interface ReviewSessionProps {
  title: string
  session: PathSession
  /** The learning band */
  band: number | undefined
}

/** A light session: the learner repeats what they want, and closes it. */
export default function ReviewSession({
  title,
  session,
  band,
}: ReviewSessionProps) {
  const finish = useFinishSessionMutation()
  const { id, tasks } = session

  return (
    <SessionFrame
      title={title}
      summary='Buổi ôn nhẹ'
      toggleLabel='Xem gợi ý'
      action={
        <Button
          size='xl'
          disabled={finish.isPending || !id}
          onClick={() =>
            id &&
            finish.mutate(id, {
              onError: () =>
                toast.error('Chưa lưu được, bạn thử lại sau một lát nhé.'),
            })
          }
        >
          Xong buổi ôn
        </Button>
      }
    >
      <p className='pb-3.5 text-[15px]'>{reviewLead(session, band)}</p>
      <ol>
        {tasks.map((task, index) => {
          const href = taskHref(task)
          return (
            <TaskRow
              key={task.id}
              task={task}
              number={index + 1}
              name={`Part ${task.part}`}
              detail={task.question?.content ?? ''}
              action={
                href &&
                !task.scoring && (
                  <Button asChild variant='outline' size='touch'>
                    <Link href={href}>Luyện lại</Link>
                  </Button>
                )
              }
            />
          )
        })}
      </ol>
    </SessionFrame>
  )
}
