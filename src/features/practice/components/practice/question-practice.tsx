'use client'

import { Credit } from '@/components/shared/credit'
import { ErrorState } from '@/components/shared/error-state'
import { IconTabsList } from '@/components/shared/icon-tabs-list'
import { ResultMessage } from '@/components/shared/result-message'
import { WorkspaceBar } from '@/components/shared/workspace-bar'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { HTTP_STATUS, PART_GROUP } from '@/constants'
import { InsufficientBalanceDialog } from '@/features/billing/components/insufficient-balance-dialog'
import { PRICING_TYPE } from '@/features/billing/pricing.constants'
import { usePricingQuery } from '@/features/billing/pricing.query'
import { findPoints } from '@/features/billing/pricing.util'
import { forecastHref } from '@/features/forecast/forecast.util'
import FinishWordsButton from '@/features/learning-path/components/practice/finish-words-button'
import PathTaskBar from '@/features/learning-path/components/practice/path-task-bar'
import { TASK_TYPE } from '@/features/learning-path/learning-path.constants'
import { learningPathKeys } from '@/features/learning-path/learning-path.query'
import { usePathTask } from '@/features/learning-path/use-path-task'
import { LeaderboardTab } from '@/features/practice/components/practice/leaderboard-tab'
import { MyAnswers } from '@/features/practice/components/practice/my-answers'
import { QuestionSteps } from '@/features/practice/components/practice/question-steps'
import { QuestionTab } from '@/features/practice/components/practice/question-tab'
import { RecorderPanel } from '@/features/practice/components/practice/recorder-panel'
import VocabularyTab from '@/features/practice/components/practice/vocabulary-tab'
import { useQuestionAnswers } from '@/features/practice/hooks/use-question-answers'
import { Link, usePathname } from '@/i18n/navigation'
import { isApiError } from '@/lib/api-error'
import { useForecastQuestionQuery, useGetQuestionAudioQuery } from '@/queries'
import route from '@/routes'
import { useAppPreference } from '@/store'
import type { ForecastQuestionType } from '@/types'
import { useQueryClient } from '@tanstack/react-query'
import { BookOpen, CircleHelp, History, Trophy } from 'lucide-react'
import { notFound, useParams, useSearchParams } from 'next/navigation'
import { useState } from 'react'

const TABS = [
  { value: 'question', label: 'Câu hỏi', icon: CircleHelp },
  { value: 'vocabulary', label: 'Từ vựng', icon: BookOpen },
  { value: 'answers', label: 'Bài đã nói', icon: History },
  { value: 'leaderboard', label: 'Bảng vàng', icon: Trophy },
] as const

type PracticeTab = (typeof TABS)[number]['value']

export default function QuestionPractice() {
  const { questionId } = useParams<{ questionId: string }>()
  const searchParams = useSearchParams()

  return (
    <Practice
      // Two tasks of a session can have the same question
      key={`${questionId}-${searchParams.get('task')}`}
      questionId={questionId}
      initialTab={
        searchParams.get('tab') === 'vocabulary' ? 'vocabulary' : 'question'
      }
    />
  )
}

/** The set page, opened at the topic or cue card of this question. */
function setHref(question: ForecastQuestionType) {
  const isPartOne = question.part === 1
  const unit = isPartOne
    ? question.forecastTopic?.id
    : question.part === 2
      ? question.id
      : question.parent?.id
  return forecastHref(question.forecast, {
    part: String(isPartOne ? PART_GROUP.PART1 : PART_GROUP.PART2),
    ...(unit ? { unit } : {}),
  })
}

/** An admin can take a question out of a set, and old links still lead here. */
function MissingQuestion({ isFromPath }: { isFromPath: boolean }) {
  const { forecastSlug } = useParams<{ forecastSlug: string }>()

  return (
    <ResultMessage
      icon={<CircleHelp />}
      title='Câu này không còn trong bộ đề'
      description='Bộ đề vừa được cập nhật. Bài bạn đã nói cho câu này vẫn còn trong lịch sử.'
      actions={
        <Button asChild size='xl'>
          <Link
            href={
              isFromPath
                ? route.learningPath
                : `${route.forecast}/${forecastSlug}`
            }
          >
            {isFromPath ? 'Về lộ trình' : 'Chọn câu khác'}
          </Link>
        </Button>
      }
    />
  )
}

interface PracticeProps {
  questionId: string
  initialTab: PracticeTab
}

function Practice({ questionId, initialTab }: PracticeProps) {
  const queryClient = useQueryClient()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { voiceId } = useAppPreference()
  const { isFromPath, task } = usePathTask()
  const [tab, setTab] = useState<PracticeTab>(initialTab)
  const [isFirstLook, setIsFirstLook] = useState(true)
  const [isShortOfCredit, setIsShortOfCredit] = useState(false)

  const { data, error, isError, refetch } = useForecastQuestionQuery(questionId)
  const question = data?.data
  const audio = useGetQuestionAudioQuery(
    question?.questionId,
    voiceId ?? undefined,
  )
  const { data: pricing } = usePricingQuery()
  const { answers, ...answersQuery } = useQuestionAnswers(question?.questionId)

  if (isApiError(error) && error.status === HTTP_STATUS.NOT_FOUND) {
    return <MissingQuestion isFromPath={isFromPath} />
  }
  if (isApiError(error) && error.status < 500) notFound()
  if (isError) {
    return (
      <ErrorState
        title='Chưa tải được câu hỏi'
        onRetry={() => void refetch()}
      />
    )
  }
  if (!question) return <PracticeSkeleton />

  const cost = findPoints(pricing?.data, PRICING_TYPE.PRACTICE, question.part)
  const costLabel = cost !== undefined && <Credit amount={cost} />
  const answerHref = (attemptId: string) =>
    `${pathname}/answer/${attemptId}${searchParams.size > 0 ? `?${searchParams}` : ''}`

  return (
    <div className='flex h-dvh flex-col'>
      {isFromPath ? (
        <PathTaskBar action={costLabel} />
      ) : (
        <WorkspaceBar
          backHref={setHref(question)}
          backLabel='Thoát'
          action={costLabel}
        >
          <QuestionSteps
            question={question}
            forecastSlug={`${question.forecast.slug}.${question.forecast.id}`}
          />
        </WorkspaceBar>
      )}

      <main className='min-h-0 flex-1 overflow-y-auto'>
        <Tabs
          value={tab}
          onValueChange={(value) => {
            setTab(value as PracticeTab)
            setIsFirstLook(false)
          }}
          className='mx-auto w-full max-w-190 gap-6 px-4 pb-8 sm:px-6'
        >
          <div className='bg-background sticky top-0 z-10 sm:pt-2'>
            <IconTabsList label='Nội dung luyện tập' tabs={TABS} />
          </div>
          <TabsContent value='question'>
            <QuestionTab
              question={question}
              audioUrl={audio.data?.data.audioUrl}
              isAudioLoading={audio.isLoading}
              autoPlay={isFirstLook}
            />
          </TabsContent>
          <TabsContent value='vocabulary'>
            <VocabularyTab questionId={question.questionId} />
          </TabsContent>
          <TabsContent value='answers'>
            <MyAnswers
              answers={answers}
              isError={answersQuery.isError}
              onRetry={() => void answersQuery.refetch()}
              answerHref={answerHref}
            />
          </TabsContent>
          <TabsContent value='leaderboard'>
            <LeaderboardTab questionId={question.questionId} />
          </TabsContent>
        </Tabs>
      </main>

      {task?.type === TASK_TYPE.VOCAB ? (
        <footer className='bg-card grid shrink-0 place-items-center border-t p-4'>
          <FinishWordsButton />
        </footer>
      ) : (
        <RecorderPanel
          question={question}
          cost={cost}
          answers={answers}
          answerHref={answerHref}
          onSent={() =>
            void queryClient.invalidateQueries({
              queryKey: learningPathKeys.mine(),
            })
          }
          onShortOfCredit={() => setIsShortOfCredit(true)}
        />
      )}

      <InsufficientBalanceDialog
        open={isShortOfCredit}
        cost={cost}
        returnUrl={pathname}
        laterLabel='Để sau, ôn từ vựng miễn phí'
        onLater={() => setTab('vocabulary')}
        onClose={() => setIsShortOfCredit(false)}
      />
    </div>
  )
}

function PracticeSkeleton() {
  return (
    <div className='flex h-dvh flex-col'>
      <div className='bg-card h-16 border-b' />
      <div className='mx-auto w-full max-w-190 flex-1 space-y-6 px-4 pt-4 sm:px-6'>
        <Skeleton className='h-13 rounded-xl' />
        <Skeleton className='h-8 w-20 rounded-full' />
        <Skeleton className='h-24 rounded-xl' />
      </div>
      <div className='bg-card h-48 border-t' />
    </div>
  )
}
