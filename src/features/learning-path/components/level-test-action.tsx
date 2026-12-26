'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { Credit } from '@/components/shared/credit'
import { Button } from '@/components/ui/button'
import { InsufficientBalanceDialog } from '@/features/billing/components/insufficient-balance-dialog'
import { TEST_STATE } from '@/features/learning-path/learning-path.constants'
import type { LevelTest } from '@/features/learning-path/learning-path.type'
import { useOpenLevelTest } from '@/features/learning-path/use-open-level-test'
import { useAuth } from '@/hooks'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { useState, type ComponentProps } from 'react'

type LevelTestActionProps = {
  test: LevelTest
  /** The words for a test that was not started yet */
  startLabel: string
} & Pick<ComponentProps<typeof Button>, 'variant' | 'size' | 'className'>

/** Opens, continues or repeats a test of the path, or shows how its scoring goes. A paid one is confirmed first. */
export default function LevelTestAction({
  test,
  startLabel,
  ...button
}: LevelTestActionProps) {
  const { openLevelTest, isOpening } = useOpenLevelTest()
  const balance = useAuth().user?.balance ?? 0
  const [asks, setAsks] = useState<'price' | 'credit' | null>(null)
  const { state, mockTestId, points } = test

  if (
    mockTestId &&
    (state === TEST_STATE.SCORING || state === TEST_STATE.RETRY)
  ) {
    return (
      <Button asChild {...button}>
        <Link href={`${route.mockTest}/${mockTestId}`}>
          {state === TEST_STATE.RETRY
            ? 'Thu lại câu bị lỗi'
            : 'Xem tiến trình chấm'}
        </Link>
      </Button>
    )
  }

  const labels = {
    [TEST_STATE.AVAILABLE]: startLabel,
    [TEST_STATE.IN_PROGRESS]: 'Làm tiếp bài đang dở',
    [TEST_STATE.SCORING]: startLabel,
    [TEST_STATE.RETRY]: startLabel,
    [TEST_STATE.SILENT]: 'Làm lại miễn phí',
  }
  const open = () => {
    if (points === 0) openLevelTest(test)
    else setAsks(balance < points ? 'credit' : 'price')
  }

  return (
    <>
      <Button disabled={isOpening} onClick={open} {...button}>
        {labels[state]}
        {points > 0 && <Credit amount={points} />}
      </Button>
      {points > 0 && (
        <>
          <ConfirmDialog
            open={asks === 'price'}
            onOpenChange={(isOpen) => !isOpen && setAsks(null)}
            title='Thi lại ngay?'
            description={
              <>
                Bài này tốn <Credit amount={points} />, làm xong bạn còn{' '}
                <Credit amount={balance - points} />. Bạn có 24 giờ để làm.
                Chặng nào đạt điểm của mốc thì có bài mới miễn phí.
              </>
            }
            confirmLabel='Thi lại'
            cancelLabel='Học tiếp'
            isLoading={isOpening}
            onConfirm={() => openLevelTest(test)}
          />
          <InsufficientBalanceDialog
            open={asks === 'credit'}
            cost={points}
            returnUrl={route.learningPath}
            onClose={() => setAsks(null)}
          />
        </>
      )}
    </>
  )
}
