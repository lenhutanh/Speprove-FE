'use client'

import { AppPagination } from '@/components/shared/pagination'
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { useValidatedSearchParams } from '@/hooks'
import { useForecastTopicListQuery } from '@/queries'
import route from '@/routes'
import { forecastDetailQuerySchema } from '@/validations'
import { keepPreviousData } from '@tanstack/react-query'
import { BookOpen } from 'lucide-react'
import { useTranslations } from 'next-intl'
import ForecastLinkCard from './forecast-link-card'

interface TopicListSectionProps {
  forecastId: string
  forecastSlug: string
}

export default function TopicListSection({
  forecastId,
  forecastSlug,
}: TopicListSectionProps) {
  const t = useTranslations('forecast')
  const {
    params: { page, limit, search, sortOrder },
  } = useValidatedSearchParams(forecastDetailQuerySchema)
  const { data, isLoading } = useForecastTopicListQuery({
    params: {
      forecastId,
      page,
      limit,
      sortOrder,
      search,
    },
    enabled: !!forecastId,
    placeholderData: keepPreviousData,
  })

  const topics = data?.data ?? []

  if (isLoading) {
    return <TopicListSkeleton />
  }

  if (!topics.length) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant='icon'>
            <BookOpen className='size-5' />
          </EmptyMedia>
          <EmptyTitle>{t('no_topics_yet')}</EmptyTitle>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className='space-y-8'>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        {topics.map((topic) => (
          <ForecastLinkCard
            key={topic.id}
            href={`${route.forecast}/${forecastSlug}/${topic.slug}.${topic.id}`}
            title={topic.name}
          />
        ))}
      </div>

      <AppPagination meta={data?.meta} />
    </div>
  )
}

function TopicListSkeleton() {
  return (
    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className='h-28 rounded-2xl' />
      ))}
    </div>
  )
}
