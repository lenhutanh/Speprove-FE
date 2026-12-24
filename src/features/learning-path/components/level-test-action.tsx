'use client'

import { Button } from '@/components/ui/button'
import { TEST_STATE } from '@/features/learning-path/learning-path.constants'
import type { LevelTest } from '@/features/learning-path/learning-path.type'
import { useOpenLevelTest } from '@/features/learning-path/use-open-level-test'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import type { ComponentProps } from 'react'

type LevelTestActionProps = {
  test: LevelTest
  /** The words for a test that was not started yet */
  startLabel: string
} & Pick<ComponentProps<typeof Button>, 'variant' | 'size' | 'className'>

/** Opens, continues or repeats the free test, or shows how its scoring goes. */
export default function LevelTestAction({
  test,
  startLabel,
  ...button
}: LevelTestActionProps) {
  const { openLevelTest, isOpening } = useOpenLevelTest()

  if (test.state === TEST_STATE.SCORING && test.mockTestId) {
    return (
      <Button asChild {...button}>
        <Link href={`${route.mockTest}/${test.mockTestId}`}>
          Xem tiến trình chấm
        </Link>
      </Button>
    )
  }

  const labels = {
    [TEST_STATE.AVAILABLE]: startLabel,
    [TEST_STATE.IN_PROGRESS]: 'Làm tiếp bài đang dở',
    [TEST_STATE.SCORING]: startLabel,
    [TEST_STATE.FAILED]: 'Làm lại miễn phí',
    [TEST_STATE.SILENT]: 'Làm lại miễn phí',
  }
  return (
    <Button disabled={isOpening} onClick={openLevelTest} {...button}>
      {labels[test.state]}
    </Button>
  )
}
