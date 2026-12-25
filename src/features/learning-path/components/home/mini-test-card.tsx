'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { Credit } from '@/components/shared/credit'
import { Button } from '@/components/ui/button'
import LevelTestAction from '@/features/learning-path/components/level-test-action'
import {
  TEST_STATE,
  type TestState,
} from '@/features/learning-path/learning-path.constants'
import { useFinishSessionMutation } from '@/features/learning-path/learning-path.query'
import type { PathSession } from '@/features/learning-path/learning-path.type'
import {
  LEVEL_TEST_MINUTES,
  LEVEL_TEST_TYPE,
} from '@/features/practice/mock-test.constants'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { useState } from 'react'
import { toast } from 'sonner'
import SessionFrame from './session-frame'

const LEADS: Record<TestState, string> = {
  AVAILABLE:
    '6 câu lấy từ những câu bạn đã học trong chặng. Làm xong bạn có báo cáo của cả chặng.',
  IN_PROGRESS: 'Mini test của bạn còn dở. Vào lại là làm tiếp từ câu đang dở.',
  SCORING: 'Mini test đang được chấm, thường mất khoảng 1 đến 2 phút.',
  RETRY:
    'Hệ thống chưa chấm được vài câu. Bạn chỉ cần thu lại mấy câu đó, miễn phí.',
  SILENT:
    'Bài vừa rồi chưa nghe được tiếng của bạn nên không tính. Kiểm tra micro rồi làm lại nhé.',
}

interface MiniTestCardProps {
  title: string
  session: PathSession
  /** The credits for this test */
  reward: number
}

/** The last session of a stage: the Mini test, or a full mock test shortly before the exam. It can be skipped. */
export default function MiniTestCard({
  title,
  session: { id, test },
  reward,
}: MiniTestCardProps) {
  const finish = useFinishSessionMutation()
  const [isSkipping, setIsSkipping] = useState(false)
  const state = test?.state ?? TEST_STATE.AVAILABLE
  const isOpen = state === TEST_STATE.AVAILABLE || state === TEST_STATE.SILENT
  const mock = isOpen ? test?.mock : null

  const skip = () =>
    id &&
    finish.mutate(id, {
      onSettled: () => setIsSkipping(false),
      onError: () => toast.error('Chưa lưu được, bạn thử lại sau một lát nhé.'),
    })

  return (
    <SessionFrame
      title={title}
      summary={`Mini test, ${LEVEL_TEST_MINUTES.mini} phút, miễn phí`}
      toggleLabel='Xem thêm'
      action={
        <div className='grid gap-2.5'>
          {mock && (
            <Button asChild size='xl'>
              <Link href={`${route.mockTest}?type=${mock.type}`}>
                Thi thử cả bài <Credit amount={mock.points} />
              </Link>
            </Button>
          )}
          <LevelTestAction
            test={{
              kind: LEVEL_TEST_TYPE.MINI,
              state,
              mockTestId: test?.mockTestId ?? null,
              points: 0,
            }}
            startLabel='Làm Mini test'
            size='xl'
            variant={mock ? 'outline' : 'default'}
          />
          {state !== TEST_STATE.SCORING && (
            <Button
              size='touch'
              variant='ghost'
              onClick={() => setIsSkipping(true)}
            >
              Bỏ qua, sang chặng sau
            </Button>
          )}
        </div>
      }
    >
      <div className='space-y-2 text-[15px]'>
        <p>{LEADS[state]}</p>
        {mock && (
          <p>
            Sắp tới ngày thi rồi, thi thử cả bài sẽ sát ngày thi thật hơn. Chọn
            một trong hai bài là đủ.
          </p>
        )}
        {reward > 0 && (
          <p>
            Hoàn thành thì được tặng <Credit amount={reward} signed />, điểm bao
            nhiêu cũng vậy.
          </p>
        )}
      </div>
      <ConfirmDialog
        open={isSkipping}
        onOpenChange={setIsSkipping}
        title='Bỏ qua bài cuối chặng?'
        description={
          <>
            Bạn sẽ không có báo cáo của chặng này
            {reward > 0 && (
              <>
                {' '}
                và <Credit amount={reward} /> của bài
              </>
            )}
            . Chặng sau được xếp theo điểm luyện của bạn.
          </>
        }
        confirmLabel='Bỏ qua'
        cancelLabel='Ở lại'
        isLoading={finish.isPending}
        onConfirm={skip}
      />
    </SessionFrame>
  )
}
