'use client'

import { BandScore } from '@/components/shared/band-score'
import { ResultMessage } from '@/components/shared/result-message'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import JourneyRoad from '@/features/learning-path/components/home/journey-road'
import LevelTestAction from '@/features/learning-path/components/level-test-action'
import {
  BAND_STEP,
  CRITERIA,
  CRITERION_LABELS,
  SPEAKING_BAND,
  type Criterion,
} from '@/features/learning-path/learning-path.constants'
import { useLearningPathQuery } from '@/features/learning-path/learning-path.query'
import { focusReason } from '@/features/learning-path/learning-path.util'
import {
  LEVEL_TEST_NAMES,
  MOCK_TEST_STATUS,
  type LevelTestType,
} from '@/features/practice/mock-test.constants'
import type {
  MockTestResponseDto,
  MockTestResult,
} from '@/features/practice/mock-test.type'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { AlertCircle, MicOff, Play } from 'lucide-react'
import type { ReactNode } from 'react'

/** The half band that holds the average before rounding, "5.0–5.5". */
function rangeText(average: number): string {
  const highest = SPEAKING_BAND.MAX - BAND_STEP
  const from = Math.min(highest, Math.floor(average / BAND_STEP) * BAND_STEP)
  return `${from.toFixed(1)}–${(from + BAND_STEP).toFixed(1)}`
}

/** The server does not count a test when at least half of its answers have no words. */
function isSilent({ attempts = [] }: MockTestResponseDto): boolean {
  const silent = attempts.filter(
    ({ summary }) => summary?.transcriptPreview === '',
  )
  return attempts.length > 0 && silent.length * 2 >= attempts.length
}

function distanceText(overall: number, target: number): string {
  const distance = target - overall
  return distance > 0
    ? `Còn ${distance.toFixed(1)} band nữa là tới mục tiêu ${target.toFixed(1)} của bạn.`
    : `Bạn đang ở mức mục tiêu ${target.toFixed(1)} rồi.`
}

function markOf(
  criterion: Criterion,
  result: MockTestResult,
): string | undefined {
  const scores = CRITERIA.map((item) => result[item] ?? 0)
  const [lowest, highest] = [Math.min(...scores), Math.max(...scores)]
  if (lowest === highest) return undefined
  if (result[criterion] === lowest) return 'Cần luyện trước'
  if (result[criterion] === highest) return 'Điểm mạnh'
}

function MeasuredLevel({
  result,
  questionCount,
}: {
  result: MockTestResult
  questionCount: number
}) {
  // The path may have been read before this test was scored
  const { data } = useLearningPathQuery({ refetchOnMount: 'always' })
  const path = data?.data
  const overall = result.overall ?? SPEAKING_BAND.MIN
  const focus = path?.week?.focus?.criterion

  return (
    <div className='flex flex-col gap-5 py-2 lg:py-6'>
      <section className='bg-mint overflow-hidden rounded-2xl'>
        <div className='space-y-2 px-5 pt-6 lg:px-8 lg:pt-8'>
          <h1 className='text-2xl font-bold tracking-tight text-balance lg:text-4xl'>
            Bạn đang ở khoảng {rangeText(result.average ?? overall)}
          </h1>
          {path?.goal && (
            <p className='text-leaf'>
              {distanceText(overall, path.goal.targetBand)}
            </p>
          )}
        </div>
        {path?.goal && path.journey && path.journey.milestones.length > 0 ? (
          <JourneyRoad
            milestones={path.journey.milestones}
            targetBand={path.goal.targetBand}
            isCompact
          />
        ) : (
          <div className='h-6 lg:h-8' />
        )}
      </section>

      <h2 className='text-xl font-bold'>Bốn tiêu chí của bạn</h2>
      <ul className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
        {CRITERIA.map((criterion) => (
          <li
            key={criterion}
            className='bg-card flex flex-col items-start gap-1.5 rounded-xl border px-4.5 py-4'
          >
            <span className='text-[15px]'>{CRITERION_LABELS[criterion]}</span>
            <BandScore
              value={result[criterion]}
              className='mt-auto text-[22px]'
            />
            <span className='text-muted-foreground min-h-5 text-sm font-semibold'>
              {markOf(criterion, result)}
            </span>
          </li>
        ))}
      </ul>

      {focus && (
        <p>
          {focusReason(focus)} Bạn trả lời một câu, xem kết quả, rồi nói lại
          chính câu đó cho tốt hơn.
        </p>
      )}
      <Button asChild size='xl'>
        <Link href={route.learningPath}>Xem lộ trình của mình</Link>
      </Button>
      <p className='text-muted-foreground text-sm'>
        Đây là ước lượng của AI từ {questionCount} câu trả lời, không phải điểm
        IELTS chính thức.
      </p>
    </div>
  )
}

function NotCounted({
  icon,
  title,
  description,
}: {
  icon: ReactNode
  title: string
  description: string
}) {
  const { data } = useLearningPathQuery({ refetchOnMount: 'always' })
  const test = data?.data?.test

  return (
    <ResultMessage
      icon={icon}
      tone='warning'
      title={title}
      description={description}
      actions={
        <>
          <Button asChild variant='outline' size='touch'>
            <Link href={route.learningPath}>Về lộ trình</Link>
          </Button>
          {test && (
            <LevelTestAction
              test={test}
              startLabel='Làm lại miễn phí'
              size='touch'
            />
          )}
        </>
      }
    />
  )
}

interface LevelTestResultProps {
  session: MockTestResponseDto
  kind: LevelTestType
}

export default function LevelTestResult({
  session,
  kind,
}: LevelTestResultProps) {
  const { status, result } = session
  const name = LEVEL_TEST_NAMES[kind]

  if (status === MOCK_TEST_STATUS.FAILED) {
    return (
      <NotCounted
        icon={<AlertCircle />}
        title={`${name} gặp lỗi khi chấm`}
        description='Lỗi từ hệ thống nên lần này không tính. Bạn làm lại miễn phí nhé.'
      />
    )
  }

  if (status === MOCK_TEST_STATUS.COMPLETED && result) {
    return isSilent(session) ? (
      <NotCounted
        icon={<MicOff />}
        title='Mình chưa nghe được tiếng của bạn'
        description='Nhiều câu trả lời không có tiếng nói nên bài này không tính. Bạn kiểm tra micro rồi thử lại nhé.'
      />
    ) : (
      <MeasuredLevel result={result} questionCount={session.totalQuestions} />
    )
  }

  const isScoring = status === MOCK_TEST_STATUS.PROCESSING
  return (
    <ResultMessage
      icon={isScoring ? <Spinner /> : <Play />}
      tone='success'
      title={isScoring ? 'Đang chấm bài của bạn' : `${name} còn dở`}
      description={
        isScoring
          ? 'Thường mất khoảng 1–2 phút. Bạn cứ rời trang này, chấm xong kết quả sẽ có trong lộ trình.'
          : 'Bạn làm tiếp từ câu đang dở nhé.'
      }
      actions={
        <>
          <Button asChild variant='outline' size='touch'>
            <Link href={route.learningPath}>Về lộ trình</Link>
          </Button>
          {!isScoring && (
            <Button asChild size='touch'>
              <Link href={`${route.mockTest}/${session.id}`}>Làm tiếp</Link>
            </Button>
          )}
        </>
      }
    />
  )
}
