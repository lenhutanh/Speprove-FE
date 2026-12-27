'use client'

import { Credit } from '@/components/shared/credit'
import { ErrorState } from '@/components/shared/error-state'
import { ResultMessage } from '@/components/shared/result-message'
import { WorkspaceBar } from '@/components/shared/workspace-bar'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { practiceHref } from '@/features/forecast/forecast.util'
import PathNextStep from '@/features/learning-path/components/practice/path-next-step'
import RepeatHint from '@/features/learning-path/components/practice/repeat-hint'
import SessionSteps from '@/features/learning-path/components/practice/session-steps'
import { repeatHintOf } from '@/features/learning-path/learning-path.util'
import { usePathTask } from '@/features/learning-path/use-path-task'
import { ATTEMPT_STATUS } from '@/features/practice/attempt.constants'
import { useAttemptQuery } from '@/features/practice/attempt.query'
import type { AttemptDetail } from '@/features/practice/attempt.type'
import { previousAnswer } from '@/features/practice/attempt.util'
import { AnswerHeading } from '@/features/practice/components/answer/answer-heading'
import { AnswerReview } from '@/features/practice/components/attempt-detail/answer-review'
import { useQuestionAnswers } from '@/features/practice/hooks/use-question-answers'
import { Link } from '@/i18n/navigation'
import { isApiError } from '@/lib/api-error'
import { CircleAlert, Hourglass } from 'lucide-react'
import { notFound, useParams, useSearchParams } from 'next/navigation'

type AnswerParams = {
  forecastSlug: string
  questionId: string
  attemptId: string
}

export default function AnswerPage() {
  const { forecastSlug, questionId, attemptId } = useParams<AnswerParams>()
  const searchParams = useSearchParams()
  const { session, task } = usePathTask()
  const { data, error, isError, refetch } = useAttemptQuery(attemptId)
  const detail = data?.data

  if (isApiError(error) && error.status < 500) notFound()

  const questionHref = `${practiceHref(forecastSlug, questionId)}${
    searchParams.size > 0 ? `?${searchParams}` : ''
  }`

  return (
    <div className='flex min-h-dvh flex-col'>
      <WorkspaceBar backHref={questionHref} backLabel='Câu hỏi'>
        {session && task && (
          <SessionSteps tasks={session.tasks} currentId={task.id} />
        )}
      </WorkspaceBar>
      <main className='mx-auto flex w-full max-w-245 flex-1 flex-col px-4 py-7 sm:px-6'>
        {isError ? (
          <ErrorState
            title='Chưa mở được bài này'
            onRetry={() => void refetch()}
          />
        ) : detail ? (
          <Answer detail={detail} questionHref={questionHref} />
        ) : (
          <div className='space-y-6'>
            <Skeleton className='h-20 rounded-xl' />
            <Skeleton className='h-28 rounded-xl' />
            <Skeleton className='h-80 rounded-xl' />
          </div>
        )}
      </main>
    </div>
  )
}

function Answer({
  detail,
  questionHref,
}: {
  detail: AttemptDetail
  questionHref: string
}) {
  const { answers = [] } = useQuestionAnswers(detail.questionId)
  const { isFromPath, path, task } = usePathTask()

  if (detail.status !== ATTEMPT_STATUS.DONE) {
    const isFailed = detail.status === ATTEMPT_STATUS.FAILED
    return (
      <ResultMessage
        tone={isFailed ? 'error' : 'warning'}
        icon={isFailed ? <CircleAlert /> : <Hourglass />}
        title={isFailed ? 'Lần này chấm bị lỗi' : 'Bài này đang được chấm'}
        description={
          isFailed
            ? 'Lỗi do hệ thống, credit của câu này đã trả lại cho bạn.'
            : 'Thường mất 1 đến 2 phút, xong là mình báo cho bạn.'
        }
        actions={
          <Button asChild size='xl'>
            <Link href={questionHref}>
              {isFailed ? 'Nói lại câu này' : 'Về câu hỏi'}
            </Link>
          </Button>
        }
      />
    )
  }

  const previous = previousAnswer(answers, detail)?.summary
  const hint = isFromPath && path ? repeatHintOf(detail, path) : null

  return (
    <div className='space-y-8'>
      <AnswerHeading
        question={detail.question.content}
        summary={detail.summary}
        previous={previous}
      />
      <AnswerReview detail={detail} previous={previous} />
      {hint && <RepeatHint hint={hint} />}
      <div className='flex flex-wrap gap-3'>
        <PathNextStep size='xl' />
        <Button asChild size='xl' variant='outline'>
          <Link href={questionHref}>
            {task && hint && !hint.isReached ? (
              <>
                Nói lại <Credit amount={task.points} />
              </>
            ) : (
              'Nói lại lần nữa'
            )}
          </Link>
        </Button>
      </div>
    </div>
  )
}
