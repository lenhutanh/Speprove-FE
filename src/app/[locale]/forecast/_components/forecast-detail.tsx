'use client'

import { Breadcrumb } from '@/components/layout/breadcrumb'
import { SplitViewSkeleton } from '@/components/shared/split-view'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PART_GROUP } from '@/constants'
import {
  ForecastHeader,
  ForecastHeaderSkeleton,
} from '@/features/forecast/components/forecast-header'
import { useQueryParams, useValidatedSearchParams } from '@/hooks'
import { useForecastQuery } from '@/queries'
import route from '@/routes'
import { forecastDetailQuerySchema } from '@/validations'
import { useTranslations } from 'next-intl'
import { notFound, useParams } from 'next/navigation'
import CueCardListSection from './cue-card-list'
import TopicListSection from './topic-list'

export default function ForecastDetail() {
  const tNav = useTranslations('header.nav')
  const { forecastSlug } = useParams<{ forecastSlug: string }>()
  const id = forecastSlug.split('.')[1]

  const {
    params: { part },
  } = useValidatedSearchParams(forecastDetailQuerySchema)
  const { setQueryParams } = useQueryParams()

  const forecastQuery = useForecastQuery(id)
  const forecast = forecastQuery.data?.data

  if (forecastQuery.isLoading) {
    return <ForecastDetailSkeleton />
  }

  if (forecastQuery.isError || !forecast) {
    notFound()
  }

  const handleTabChange = (value: string) => {
    setQueryParams({ part: value, search: null, category: null })
  }

  return (
    <div className='space-y-6'>
      <Breadcrumb
        items={[
          { label: tNav('forecast'), href: route.forecast },
          { label: forecast.name },
        ]}
      />

      <ForecastHeader forecast={forecast} />

      <Tabs
        value={String(part)}
        onValueChange={handleTabChange}
        className='space-y-4'
      >
        <TabsList>
          <TabsTrigger value={PART_GROUP.PART1} className='cursor-pointer'>
            Part 1
          </TabsTrigger>
          <TabsTrigger value={PART_GROUP.PART2} className='cursor-pointer'>
            Part 2 & 3
          </TabsTrigger>
        </TabsList>

        <TabsContent value={PART_GROUP.PART1}>
          <TopicListSection forecastId={id} forecastSlug={forecastSlug} />
        </TabsContent>

        <TabsContent value={PART_GROUP.PART2}>
          <CueCardListSection forecastId={id} forecastSlug={forecastSlug} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function ForecastDetailSkeleton() {
  return (
    <div className='mx-auto max-w-330 space-y-6 px-6 py-8'>
      <ForecastHeaderSkeleton />
      <Skeleton className='h-10 w-44' />
      <SplitViewSkeleton />
    </div>
  )
}
