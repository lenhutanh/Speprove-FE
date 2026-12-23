'use client'

import { Button } from '@/components/ui/button'
import { practiceHref } from '@/features/forecast/forecast.util'
import { useUnitQuestions } from '@/features/forecast/use-unit-questions'
import { Link } from '@/i18n/navigation'
import type { ForecastQuestionType } from '@/types'
import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react'

interface QuestionStepsProps {
  question: ForecastQuestionType
  forecastSlug: string
}

/** The place of a question among the questions of its topic or cue card, and the way to its neighbours. */
export function QuestionSteps({ question, forecastSlug }: QuestionStepsProps) {
  const { part, forecast, forecastTopicId, forecastTopic, prev, next } =
    question
  const { data } = useUnitQuestions({
    forecastId: forecast.id,
    topicLinkId:
      part === 1 ? (forecastTopic?.id ?? forecastTopicId) : undefined,
    cueCardId: part === 3 ? question.parent?.questionId : undefined,
  })
  const index = data?.data.findIndex(({ id }) => id === question.id) ?? -1

  return (
    <nav aria-label='Các câu cùng nhóm' className='flex items-center gap-1'>
      <Neighbour
        label='Câu trước'
        icon={ChevronLeft}
        href={prev && practiceHref(forecastSlug, prev.id)}
      />
      <span className='text-sm font-semibold whitespace-nowrap tabular-nums'>
        {index < 0
          ? part === 2
            ? 'Cue card'
            : `Part ${part}`
          : `Câu ${index + 1} trên ${data?.data.length}`}
      </span>
      <Neighbour
        label='Câu sau'
        icon={ChevronRight}
        href={next && practiceHref(forecastSlug, next.id)}
      />
    </nav>
  )
}

function Neighbour({
  label,
  icon: Icon,
  href,
}: {
  label: string
  icon: LucideIcon
  href?: string | null
}) {
  if (!href) {
    return (
      <Button variant='ghost' size='icon-touch' aria-label={label} disabled>
        <Icon />
      </Button>
    )
  }
  return (
    <Button asChild variant='ghost' size='icon-touch'>
      <Link href={href} aria-label={label}>
        <Icon />
      </Link>
    </Button>
  )
}
