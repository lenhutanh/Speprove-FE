'use client'

import { BandScore } from '@/components/shared/band-score'
import { Credit } from '@/components/shared/credit'
import { ErrorState } from '@/components/shared/error-state'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PART_GROUP, PART_KIND } from '@/constants'
import { PRICING_TYPE } from '@/features/billing/pricing.constants'
import { usePricingQuery } from '@/features/billing/pricing.query'
import { findPoints } from '@/features/billing/pricing.util'
import { FORECAST_LIMITS } from '@/features/forecast/forecast.constants'
import { practiceHref } from '@/features/forecast/forecast.util'
import type { SetUnit } from '@/features/forecast/use-set-units'
import type { PracticeSummary } from '@/features/practice/attempt.type'
import { Link } from '@/i18n/navigation'
import { useForecastQuestionListQuery } from '@/queries'
import type { ForecastQuestionType } from '@/types'
import { cn } from 'cn'
import { ChevronLeft } from 'lucide-react'

type PracticedQuestion = PracticeSummary['questions'][number]

interface UnitDetailProps {
  forecastId: string
  forecastSlug: string
  unit: SetUnit
  practiced?: PracticedQuestion[]
  onlyNew: boolean
  onBack: () => void
  className?: string
}

export function UnitDetail({
  forecastId,
  forecastSlug,
  unit: { id, unitId, name, cueCard },
  practiced = [],
  onlyNew,
  onBack,
  className,
}: UnitDetailProps) {
  const { data, isError, refetch } = useForecastQuestionListQuery({
    enabled: true,
    params: {
      forecastId,
      page: 1,
      limit: FORECAST_LIMITS.QUESTIONS_PER_TOPIC_MAX,
      sortOrder: 'asc',
      ...(cueCard
        ? { part: PART_GROUP.PART3, parentId: unitId }
        : { part: PART_GROUP.PART1, forecastTopicId: id }),
    },
  })
  const { data: pricing } = usePricingQuery()
  const costOf = (part: number) =>
    findPoints(pricing?.data, PRICING_TYPE.PRACTICE, part)
  const questionCost = costOf(cueCard ? PART_KIND.THREE : PART_KIND.ONE)

  const results = new Map(practiced.map((item) => [item.questionId, item]))
  const questions = data?.data
  const shown = questions?.filter(
    ({ questionId }) => !onlyNew || !results.has(questionId),
  )

  return (
    <section
      aria-label={name}
      className={cn(
        'bg-card space-y-4 rounded-xl border p-5 lg:p-6',
        className,
      )}
    >
      <Button
        variant='link'
        onClick={onBack}
        className='h-11 px-0 font-semibold has-[>svg]:px-0 lg:hidden'
      >
        <ChevronLeft />
        {cueCard ? 'Danh sách cue card' : 'Danh sách chủ đề'}
      </Button>
      <h2 lang='en' className='text-xl font-bold lg:text-2xl'>
        {name}
      </h2>
      {cueCard && (
        <CueCardPanel
          cueCard={cueCard}
          result={results.get(unitId)}
          cost={costOf(PART_KIND.TWO)}
          href={practiceHref(forecastSlug, id)}
        />
      )}
      {isError ? (
        <ErrorState
          title='Chưa tải được câu hỏi'
          onRetry={() => void refetch()}
        />
      ) : !questions || !shown ? (
        <Skeleton className='h-56 rounded-xl' />
      ) : (
        questions.length > 0 && (
          <div>
            <div className='flex justify-between gap-3 pb-3.5 text-sm'>
              <h3 className='font-semibold'>
                {questionsTitle({
                  isCueCard: Boolean(cueCard),
                  onlyNew,
                  count: shown.length,
                })}
              </h3>
              {questionCost !== undefined && (
                <span className='text-muted-foreground'>
                  <Credit amount={questionCost} /> mỗi câu
                </span>
              )}
            </div>
            <ul className='divide-y border-t'>
              {shown.map((question) => (
                <QuestionItem
                  key={question.id}
                  question={question}
                  result={results.get(question.questionId)}
                  href={practiceHref(forecastSlug, question.id)}
                />
              ))}
            </ul>
          </div>
        )
      )}
    </section>
  )
}

function questionsTitle({
  isCueCard,
  onlyNew,
  count,
}: {
  isCueCard: boolean
  onlyNew: boolean
  count: number
}) {
  if (onlyNew) {
    if (count === 0) return 'Bạn đã luyện hết câu hỏi Part 3'
    return `Còn ${count} câu chưa luyện`
  }
  return isCueCard ? 'Câu hỏi Part 3 đi kèm' : `${count} câu hỏi`
}

function CueCardPanel({
  cueCard,
  result,
  cost,
  href,
}: {
  cueCard: NonNullable<SetUnit['cueCard']>
  result?: PracticedQuestion
  cost?: number
  href: string
}) {
  return (
    <div className='bg-mint flex flex-col items-start gap-3 rounded-xl p-5'>
      {cueCard.bulletPoints.length > 0 && (
        <div lang='en' className='space-y-2'>
          <p className='text-sm font-semibold'>You should say</p>
          <ul className='list-disc space-y-1 pl-5'>
            {cueCard.bulletPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      )}
      {result && <BestBand result={result} />}
      <Button asChild size='xl' className='h-auto min-h-13 whitespace-normal'>
        <Link href={href}>
          {result ? 'Luyện lại cue card này' : 'Luyện cue card này'}
          {cost !== undefined && <Credit amount={cost} />}
        </Link>
      </Button>
    </div>
  )
}

function QuestionItem({
  question: { content },
  result,
  href,
}: {
  question: ForecastQuestionType
  result?: PracticedQuestion
  href: string
}) {
  return (
    <li className='flex min-h-16 items-center justify-between gap-4 py-3'>
      <div className='min-w-0 space-y-1'>
        <p lang='en'>{content}</p>
        {result && <BestBand result={result} />}
      </div>
      <Button asChild variant={result ? 'outline' : 'soft'} size='touch'>
        <Link
          href={href}
          aria-label={`${result ? 'Luyện lại' : 'Luyện'}: ${content}`}
        >
          {result ? 'Luyện lại' : 'Luyện'}
        </Link>
      </Button>
    </li>
  )
}

function BestBand({ result: { best } }: { result: PracticedQuestion }) {
  return (
    <p className='text-muted-foreground flex items-center gap-2 text-sm'>
      {best === null ? (
        'Đã luyện'
      ) : (
        <>
          Cao nhất <BandScore value={best} className='text-base' />
        </>
      )}
    </p>
  )
}
