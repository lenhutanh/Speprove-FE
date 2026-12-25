'use client'

import { Credit } from '@/components/shared/credit'
import { Button } from '@/components/ui/button'
import LevelTestAction from '@/features/learning-path/components/level-test-action'
import {
  STOP_STATE,
  TEST_STATE,
} from '@/features/learning-path/learning-path.constants'
import type { LearningPath } from '@/features/learning-path/learning-path.type'
import { nextTask, taskHref } from '@/features/learning-path/learning-path.util'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { Flag } from 'lucide-react'
import Road from './road'
import StopIcon from './stop-icon'

const PART_NAMES = { 1: 'Part 1', 2: 'Cue card', 3: 'Part 3' } as const

const TEST_HINTS = {
  [TEST_STATE.AVAILABLE]: null,
  [TEST_STATE.IN_PROGRESS]: null,
  [TEST_STATE.SCORING]: 'Bài đo đang được chấm. Có kết quả là có lộ trình.',
  [TEST_STATE.RETRY]:
    'Có câu hệ thống chưa chấm được. Bạn chỉ cần thu lại mấy câu đó.',
  [TEST_STATE.SILENT]:
    'Bài đo trước chưa nghe được tiếng của bạn. Kiểm tra micro rồi đo lại nhé.',
}

interface StarterViewProps {
  path: LearningPath
  starter: NonNullable<LearningPath['starter']>
  onEnterBand: () => void
}

export default function StarterView({
  path,
  starter,
  onEnterBand,
}: StarterViewProps) {
  const { session, test } = path
  const parts = starter.parts.toSorted(
    (a, b) => Number(b.done) - Number(a.done),
  )
  const doneCount = parts.filter((part) => part.done).length
  const number = doneCount + 1
  const task = session ? nextTask(session) : undefined
  const isScoring = session?.tasks.some((item) => item.scoring)
  const hint = test && TEST_HINTS[test.state]

  return (
    <div className='flex flex-col lg:gap-6'>
      <section
        aria-label='Tuần khởi động'
        className='bg-mint overflow-hidden lg:rounded-2xl'
      >
        <div className='space-y-1.5 px-4 pt-5 pb-3 lg:px-7'>
          <h1 className='text-xl font-bold tracking-tight text-balance lg:text-3xl'>
            Còn {parts.length - doneCount} câu nữa là có lộ trình của riêng bạn
          </h1>
          <p className='text-leaf'>
            Đây là tuần khởi động. Mình cần nghe đủ {parts.length} câu để biết
            bạn nên bắt đầu từ đâu.
          </p>
        </div>
        <Road
          kind='step'
          label='Các câu khởi động'
          end={{
            icon: <Flag className='size-6' aria-hidden />,
            label: 'Lộ trình',
          }}
          marks={parts.map(({ part, done }, index) => {
            const state = done
              ? STOP_STATE.DONE
              : index === doneCount
                ? STOP_STATE.NEXT
                : STOP_STATE.LATER
            return {
              key: String(index),
              state,
              mark: <StopIcon state={state} number={index + 1} />,
              title: `Câu ${index + 1}`,
              caption: done
                ? 'Đã trả lời'
                : index === doneCount
                  ? 'Tiếp theo'
                  : PART_NAMES[part],
            }
          })}
        />
      </section>

      <div className='grid items-start gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-6 lg:p-0'>
        <section className='bg-card grid gap-4 rounded-xl border px-6 py-5.5'>
          {task ? (
            <>
              <div className='flex items-baseline justify-between gap-4'>
                <h2 className='text-xl font-bold'>
                  Câu tiếp theo:{' '}
                  {task.part === 2 ? 'cue card' : PART_NAMES[task.part]}
                </h2>
                <Credit
                  amount={task.points}
                  className='text-muted-foreground text-sm'
                />
              </div>
              <p>{task.question?.content}</p>
              <Button asChild size='xl'>
                <Link href={taskHref(task)!}>Trả lời câu {number}</Link>
              </Button>
            </>
          ) : (
            <>
              <h2 className='text-xl font-bold'>
                {isScoring
                  ? 'Đang chấm câu vừa rồi'
                  : 'Bạn đã trả lời hết câu gợi ý'}
              </h2>
              <p>
                Trả lời thêm câu bất kỳ ở Forecast, mình tính luôn vào{' '}
                {parts.length} câu khởi động.
              </p>
              <Button asChild size='xl'>
                <Link href={route.forecast}>Chọn câu ở Forecast</Link>
              </Button>
            </>
          )}
        </section>

        <section className='bg-card grid gap-3.5 rounded-xl border px-6 py-5.5'>
          <h2 className='text-lg font-bold'>Muốn có lộ trình ngay?</h2>
          {hint && <p className='text-muted-foreground text-sm'>{hint}</p>}
          {test && (
            <LevelTestAction
              test={test}
              startLabel='Làm bài đo 7 phút, miễn phí'
              variant='outline'
              size='xl'
            />
          )}
          <Button variant='outline' size='xl' onClick={onEnterBand}>
            Mình biết band rồi
          </Button>
        </section>
      </div>
    </div>
  )
}
