import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import route from '@/routes'
import { ForecastQuestionType } from '@/types'
import { FileText } from 'lucide-react'
import { useTranslations } from 'next-intl'
import ForecastLinkCard from '../../../_components/forecast-link-card'

interface Part1QuestionListProps {
  questions?: ForecastQuestionType[]
  isLoading: boolean
  forecastSlug: string
  topicSlug: string
}

export default function Part1QuestionList({
  questions,
  isLoading,
  forecastSlug,
}: Part1QuestionListProps) {
  const tCommon = useTranslations('common')

  if (isLoading) {
    return (
      <div className='space-y-3'>
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className='h-20 rounded-xl' />
        ))}
      </div>
    )
  }

  if (!questions?.length) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant='icon'>
            <FileText className='size-5' />
          </EmptyMedia>
          <EmptyTitle>{tCommon('no_questions')}</EmptyTitle>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
      {questions.map((question, index) => (
        <ForecastLinkCard
          key={question.id}
          href={`${route.forecast}/${forecastSlug}/practice/${question.id}`}
          title={question.content}
          index={index + 1}
        />
      ))}
    </div>
  )
}
