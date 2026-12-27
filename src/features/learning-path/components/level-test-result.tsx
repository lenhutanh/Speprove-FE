'use client'

import { ResultMessage } from '@/components/shared/result-message'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import LevelTestAction from '@/features/learning-path/components/level-test-action'
import MeasuredLevel from '@/features/learning-path/components/test-result/measured-level'
import MilestoneMissed from '@/features/learning-path/components/test-result/milestone-missed'
import StageReport from '@/features/learning-path/components/test-result/stage-report'
import {
  NEWS_TYPE,
  SPEAKING_BAND,
} from '@/features/learning-path/learning-path.constants'
import { useLearningPathQuery } from '@/features/learning-path/learning-path.query'
import type {
  LearningPath,
  LevelTest,
} from '@/features/learning-path/learning-path.type'
import { currentMilestone } from '@/features/learning-path/learning-path.util'
import { ATTEMPT_STATUS } from '@/features/practice/attempt.constants'
import {
  LEVEL_TEST_NAMES,
  LEVEL_TEST_TYPE,
  MOCK_TEST_STATUS,
  type LevelTestType,
} from '@/features/practice/mock-test.constants'
import type {
  MockTestResponseDto,
  MockTestResult,
} from '@/features/practice/mock-test.type'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { AlertCircle, MicOff, Play, RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'

/** The server does not count a test when at least half of its answers (or an entire part of a Mini test) have no words. */
function isSilent({ type, attempts = [] }: MockTestResponseDto): boolean {
  const silent = attempts.filter(
    ({ summary }) => summary?.transcriptPreview === '',
  )
  if (attempts.length > 0 && silent.length * 2 >= attempts.length) return true
  if (type !== LEVEL_TEST_TYPE.MINI) return false
  const parts = new Set(
    attempts.map(({ part }) => part).filter((part) => part != null),
  )
  return [...parts].some((part) =>
    attempts
      .filter((item) => item.part === part)
      .every(({ summary }) => summary?.transcriptPreview === ''),
  )
}

/** The Mini test belongs to the session, the other two to the path. */
function testToRepeat(
  path: LearningPath | undefined,
  kind: LevelTestType,
): LevelTest | null | undefined {
  if (kind !== LEVEL_TEST_TYPE.MINI) return path?.test
  const test = path?.session?.test
  return test && { ...test, kind, points: 0 }
}

function NotCounted({
  icon,
  title,
  description,
  kind,
}: {
  icon: ReactNode
  title: string
  description: string
  kind: LevelTestType
}) {
  const { data } = useLearningPathQuery({ refetchOnMount: 'always' })
  const test = testToRepeat(data?.data, kind)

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

function RetryNeeded({
  session: { id, attempts = [] },
}: {
  session: MockTestResponseDto
}) {
  const failed = attempts.filter(
    ({ status }) => status === ATTEMPT_STATUS.FAILED,
  )
  return (
    <ResultMessage
      icon={<RotateCcw />}
      tone='warning'
      title={`Còn ${failed.length || 'vài'} câu cần thu lại`}
      description='Hệ thống chưa chấm được mấy câu này. Bạn chỉ thu lại đúng các câu đó, miễn phí, những câu khác giữ nguyên.'
      actions={
        <>
          <Button asChild variant='outline' size='touch'>
            <Link href={route.learningPath}>Về lộ trình</Link>
          </Button>
          <Button asChild size='touch'>
            <Link href={`${route.mockTest}/${id}`}>
              Thu lại {failed.length || 'các'} câu
            </Link>
          </Button>
        </>
      }
    />
  )
}

function LevelResult({
  session: { totalQuestions, startedAt },
  result,
  kind,
}: {
  session: MockTestResponseDto
  result: MockTestResult
  kind: LevelTestType
}) {
  // The path may have been read before this test was scored
  const { data, isFetchedAfterMount } = useLearningPathQuery({
    refetchOnMount: 'always',
  })
  const path = data?.data

  if (kind === LEVEL_TEST_TYPE.MILESTONE) {
    if (!isFetchedAfterMount) {
      return (
        <ResultMessage
          icon={<Spinner />}
          tone='success'
          title='Đang mở kết quả'
          description='Chờ mình một chút nhé.'
        />
      )
    }
    const target = currentMilestone(path)?.band
    const overall = result.overall ?? SPEAKING_BAND.MIN
    // This test passed its milestone, or a later one did: then the milestone of the path is another one
    const isBehind =
      path?.journey?.milestones.some(
        ({ passedAt }) => passedAt != null && passedAt >= startedAt,
      ) ||
      path?.news.some(
        ({ type, at }) =>
          type === NEWS_TYPE.MILESTONE_PASSED && at >= startedAt,
      )
    if (path && !isBehind && target !== undefined && overall < target) {
      return (
        <MilestoneMissed
          result={result}
          overall={overall}
          target={target}
          test={path.test}
        />
      )
    }
  }
  return (
    <MeasuredLevel result={result} questionCount={totalQuestions} path={path} />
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
        kind={kind}
      />
    )
  }

  if (status === MOCK_TEST_STATUS.RETRY) {
    return <RetryNeeded session={session} />
  }

  if (status === MOCK_TEST_STATUS.COMPLETED && result) {
    if (isSilent(session)) {
      return (
        <NotCounted
          icon={<MicOff />}
          title='Mình chưa nghe được tiếng của bạn'
          description='Nhiều câu trả lời không có tiếng nói nên bài này không tính. Bạn kiểm tra micro rồi thử lại nhé.'
          kind={kind}
        />
      )
    }
    return kind === LEVEL_TEST_TYPE.MINI ? (
      <StageReport testId={session.id} />
    ) : (
      <LevelResult session={session} result={result} kind={kind} />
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
