'use client'

import { Button } from '@/components/ui/button'
import LevelTestAction from '@/features/learning-path/components/level-test-action'
import {
  PATH_STAGE,
  TARGET_BAND,
  TEST_STATE,
  type TestState,
} from '@/features/learning-path/learning-path.constants'
import type {
  GoalDraft,
  LearningPath,
  PathLevel,
} from '@/features/learning-path/learning-path.type'
import {
  LEVEL_TEST_NAMES,
  LEVEL_TEST_TYPE,
} from '@/features/practice/mock-test.constants'
import type { ReactNode } from 'react'

const TEST_MESSAGES: Record<TestState, string> = {
  AVAILABLE:
    'đã mở, miễn phí. Bạn làm lúc nào sẵn sàng cũng được. Bắt đầu rồi thì có 24 giờ để làm xong.',
  IN_PROGRESS: 'của bạn còn dở.',
  SCORING: 'của bạn đang được chấm.',
  RETRY:
    'có câu hệ thống chưa chấm được. Bạn chỉ cần thu lại mấy câu đó, miễn phí.',
  SILENT:
    'chưa nghe được tiếng của bạn nên không tính. Kiểm tra micro rồi làm lại nhé.',
}

function Notice({
  title,
  children,
  action,
}: {
  title: string
  children: ReactNode
  action: ReactNode
}) {
  return (
    <section className='bg-sun text-sun-foreground flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl px-6 py-4.5'>
      <div className='max-w-[60ch] flex-[1_1_18rem]'>
        <h2 className='text-lg font-bold'>{title}</h2>
        <p className='text-[15px]'>{children}</p>
      </div>
      {action}
    </section>
  )
}

function TightNotice({
  reachableBand,
  level,
  button,
}: {
  reachableBand: number | null
  level: PathLevel | null
  button: (label: string, offer?: Partial<GoalDraft>) => ReactNode
}) {
  const isOffered = reachableBand !== null && reachableBand >= TARGET_BAND.MIN
  return (
    <Notice
      title='Ngày thi hơi gấp so với mục tiêu'
      action={
        isOffered
          ? button(`Đặt mục tiêu ${reachableBand.toFixed(1)}`, {
              targetBand: reachableBand,
            })
          : button('Điều chỉnh')
      }
    >
      {reachableBand === null
        ? `Từ giờ tới ngày thi chưa đủ để lên nửa band. Khoảng thời gian này hợp để luyện chắc band ${level ? `${level.overall.toFixed(1)} ` : ''}hiện tại.`
        : `Theo nhịp hiện tại, tới ngày thi bạn kịp mốc ${reachableBand.toFixed(1)}. Bạn cũng có thể học thêm ngày hoặc tăng nhịp học.`}
    </Notice>
  )
}

interface PathNoticesProps {
  path: LearningPath
  /** Opens the goal form, with what the page suggests already filled in */
  onAdjust: (offer?: Partial<GoalDraft>) => void
}

export default function PathNotices({ path, onAdjust }: PathNoticesProps) {
  const { stage, goal, level, levelHint, tight, test } = path
  const target = goal?.targetBand.toFixed(1)
  const isTestShown =
    test &&
    (test.state !== TEST_STATE.AVAILABLE ||
      // A paid one waits on the card of the goal: the page does not push it
      (test.kind === LEVEL_TEST_TYPE.MILESTONE && test.points === 0))
  const adjustButton = (label: string, offer?: Partial<GoalDraft>) => (
    <Button size='touch' onClick={() => onAdjust(offer)}>
      {label}
    </Button>
  )

  return (
    <>
      {stage === PATH_STAGE.PAUSED && (
        <Notice
          title='Ngày thi của bạn đã qua'
          action={adjustButton('Chọn ngày thi mới')}
        >
          Lộ trình đang tạm dừng. Chọn ngày thi mới, hoặc bỏ ngày thi để học
          tiếp.
        </Notice>
      )}
      {stage === PATH_STAGE.COMPLETED && (
        <Notice
          title={`Bạn đã tới mục tiêu ${target}`}
          action={adjustButton('Đặt mục tiêu mới')}
        >
          Đặt mục tiêu cao hơn để mở các mốc mới.
        </Notice>
      )}
      {tight && <TightNotice {...tight} level={level} button={adjustButton} />}
      {isTestShown && (
        <Notice
          title={LEVEL_TEST_NAMES[test.kind]}
          action={
            <LevelTestAction
              test={test}
              startLabel='Làm bài kiểm tra'
              size='touch'
            />
          }
        >
          {LEVEL_TEST_NAMES[test.kind]} {TEST_MESSAGES[test.state]}
        </Notice>
      )}
      {levelHint && level && (
        <Notice
          title={
            levelHint.suggested === level.measured
              ? `Bài kiểm tra đo được band ${levelHint.suggested.toFixed(1)}`
              : `Bạn đang nói ở khoảng band ${levelHint.suggested.toFixed(1)}`
          }
          action={adjustButton(`Dùng ${levelHint.suggested.toFixed(1)}`, {
            speakingBand: levelHint.suggested,
          })}
        >
          {levelHint.suggested === level.measured
            ? 'Band này khác với band'
            : 'Đây là điểm trung bình 10 câu gần nhất, khác với band'}{' '}
          {level.overall.toFixed(1)} bạn đang học.
        </Notice>
      )}
    </>
  )
}
