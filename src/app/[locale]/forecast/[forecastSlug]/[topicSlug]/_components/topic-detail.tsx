'use client'

import { Breadcrumb } from '@/components/layout/breadcrumb'
import { Skeleton } from '@/components/ui/skeleton'
import { PART_GROUP } from '@/constants'
import { useValidatedSearchParams } from '@/hooks'
import { useForecastQuestionListQuery, useForecastTopicQuery } from '@/queries'
import route from '@/routes'
import { forecastQuestionQuerySchema } from '@/validations'
import { useParams } from 'next/navigation'
import Part1QuestionList from './part1-question-list'

export default function TopicDetail() {
  const { forecastSlug, topicSlug } = useParams<{
    forecastSlug: string
    topicSlug: string
  }>()
  const forecastTopicId = topicSlug.split('.')[1]
  const forecastId = forecastSlug.split('.')[1]

  const {
    params: { limit, page, sortOrder },
  } = useValidatedSearchParams(forecastQuestionQuerySchema)

  const topicQuery = useForecastTopicQuery(forecastTopicId)
  const topic = topicQuery.data?.data

  const { data, isLoading } = useForecastQuestionListQuery({
    enabled: !!topicSlug,
    params: {
      forecastId,
      forecastTopicId,
      part: PART_GROUP.PART1,
      limit,
      page,
      sortOrder,
    },
  })

  if (topicQuery.isLoading) return <TopicDetailSkeleton />
  if (!topic) return null

  return (
    <>
      <Breadcrumb
        items={[
          { label: 'Forecast', href: route.forecast },
          {
            label: topic.forecast.name,
            href: `${route.forecast}/${forecastSlug}`,
          },
          { label: `Part 1 - ${topic.name}` },
        ]}
      />

      <div className='space-y-6'>
        <h1 className='text-foreground text-2xl leading-snug font-semibold'>
          {topic.name}
        </h1>

        <Part1QuestionList
          questions={data?.data}
          isLoading={isLoading}
          forecastSlug={forecastSlug}
          topicSlug={topicSlug}
        />
      </div>
    </>
  )
}

function TopicDetailSkeleton() {
  return (
    <div className='space-y-6'>
      <Skeleton className='h-4 w-20' />
      <div className='space-y-6'>
        <Skeleton className='h-8 w-2/3' />
        <div className='space-y-3'>
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className='h-20 rounded-xl' />
          ))}
        </div>
      </div>
    </div>
  )
}
