'use client'

import { ErrorState } from '@/components/shared/error-state'
import { ResultMessage } from '@/components/shared/result-message'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import LevelTestResult from '@/features/learning-path/components/level-test-result'
import { ScoredTest } from '@/features/practice/components/mock-test-result/scored-test'
import { failureMessageKey } from '@/features/practice/failure.constants'
import { MOCK_TEST_STATUS } from '@/features/practice/mock-test.constants'
import { useMockTestQuery } from '@/features/practice/mock-test.query'
import type { MockTestResponseDto } from '@/features/practice/mock-test.type'
import { isLevelTest, testName } from '@/features/practice/mock-test.util'
import { Link } from '@/i18n/navigation'
import { isApiError } from '@/lib/api-error'
import route from '@/routes'
import { CircleAlert, Play } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { notFound } from 'next/navigation'

interface MockTestResultProps {
  mockTestId: string
}

export default function MockTestResult({ mockTestId }: MockTestResultProps) {
  // The room left the test in the cache as it was before the last answer
  const { data, error, isError, refetch } = useMockTestQuery(mockTestId, {
    refetchOnMount: 'always',
  })
  const test = data?.data

  if (isApiError(error) && error.status < 500) notFound()
  if (isError) {
    return (
      <ErrorState title='Chưa mở được kết quả' onRetry={() => void refetch()} />
    )
  }
  if (!test) return <ResultSkeleton />

  if (isLevelTest(test.type)) {
    return <LevelTestResult session={test} kind={test.type} />
  }
  if (test.status === MOCK_TEST_STATUS.FAILED) return <FailedTest test={test} />
  if (test.status === MOCK_TEST_STATUS.COMPLETED && test.result) {
    return <ScoredTest test={test} result={test.result} />
  }
  return <UnscoredTest test={test} />
}

function UnscoredTest({ test }: { test: MockTestResponseDto }) {
  const isScoring = test.status === MOCK_TEST_STATUS.PROCESSING

  return (
    <ResultMessage
      icon={isScoring ? <Spinner /> : <Play />}
      tone='success'
      title={isScoring ? 'Đang chấm bài của bạn' : 'Bài thi còn dở'}
      description={
        isScoring
          ? 'Thường mất khoảng 1 đến 2 phút. Bạn cứ rời trang này, có điểm là mình báo cho bạn.'
          : `Bạn đã nộp ${test.currentQuestionIndex} trên ${test.totalQuestions} câu. Vào lại là làm tiếp từ câu đang dở.`
      }
      actions={
        <>
          {!isScoring && (
            <Button asChild size='xl'>
              <Link href={`${route.mockTest}/${test.id}`}>Làm tiếp</Link>
            </Button>
          )}
          <Button asChild size='xl' variant='outline'>
            <Link href={route.learningPath}>Về lộ trình</Link>
          </Button>
        </>
      }
    />
  )
}

function FailedTest({ test }: { test: MockTestResponseDto }) {
  const t = useTranslations('practice.failure')

  return (
    <ResultMessage
      icon={<CircleAlert />}
      tone='warning'
      title={`${testName(test.type)} gặp lỗi khi chấm`}
      description={
        <>
          <ul>
            {test.failures.map(({ attemptId, code }) => {
              const answer = test.attempts?.find(({ id }) => id === attemptId)
              return (
                <li key={attemptId}>
                  {answer && `Câu ${answer.order + 1}: `}
                  {t(failureMessageKey(code))}
                </li>
              )
            })}
          </ul>
          {test.refundedAt && <p>{t('refunded')}</p>}
        </>
      }
      actions={
        <>
          <Button asChild size='xl'>
            <Link href={`${route.mockTest}?type=${test.type}`}>Thi lại</Link>
          </Button>
          <Button asChild size='xl' variant='outline'>
            <Link href={route.learningPath}>Về lộ trình</Link>
          </Button>
        </>
      }
    />
  )
}

function ResultSkeleton() {
  return (
    <div className='flex flex-col gap-6'>
      <div className='grid gap-4 md:grid-cols-[2fr_3fr] md:gap-6'>
        <Skeleton className='h-64 rounded-2xl' />
        <Skeleton className='h-64 rounded-xl' />
      </div>
      <Skeleton className='h-56 rounded-xl' />
    </div>
  )
}
