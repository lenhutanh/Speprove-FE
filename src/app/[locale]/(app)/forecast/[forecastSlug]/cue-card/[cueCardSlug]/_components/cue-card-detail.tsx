'use client'

import { Breadcrumb } from '@/components/layout/breadcrumb'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  PART2_CATEGORY_OPTIONS,
  PART3_PER_CUE_CARD_MAX,
  PART_GROUP,
} from '@/constants'
import {
  useForecastQuestionListQuery,
  useForecastQuestionQuery,
} from '@/queries'
import route from '@/routes'
import { getOptionLabel } from '@/utils'
import { useTranslations } from 'next-intl'
import { notFound, useParams } from 'next/navigation'
import ForecastLinkCard from '../../../../_components/forecast-link-card'

export default function CueCardDetail() {
  const t = useTranslations('forecast')
  const tNav = useTranslations('header.nav')
  const { forecastSlug, cueCardSlug } = useParams<{
    forecastSlug: string
    cueCardSlug: string
  }>()
  const cueCardId = cueCardSlug.split('.').pop() ?? ''
  const forecastHref = `${route.forecast}/${forecastSlug}`

  const cueCardQuery = useForecastQuestionQuery(cueCardId)
  const cueCard = cueCardQuery.data?.data
  const isCueCard = cueCard?.part === 2

  const part3Query = useForecastQuestionListQuery({
    enabled: isCueCard,
    params: {
      forecastId: cueCard?.forecast.id ?? '',
      part: PART_GROUP.PART3,
      parentId: cueCard?.questionId,
      page: 1,
      limit: PART3_PER_CUE_CARD_MAX,
      sortOrder: 'asc',
    },
  })

  if (cueCardQuery.isLoading) return <CueCardDetailSkeleton />
  if (cueCardQuery.isError || !cueCard || cueCard.part !== 2) notFound()

  const category = getOptionLabel(PART2_CATEGORY_OPTIONS, cueCard.category)
  const part3 = part3Query.data?.data ?? []

  return (
    <>
      <Breadcrumb
        items={[
          { label: tNav('forecast'), href: route.forecast },
          {
            label: cueCard.forecast.name,
            href: `${forecastHref}?part=${PART_GROUP.PART2}&category=${cueCard.category}`,
          },
          { label: cueCard.content },
        ]}
      />

      <div className='space-y-6'>
        <h1 className='text-foreground text-xl leading-snug font-semibold sm:text-2xl'>
          {cueCard.content}
        </h1>

        <ForecastLinkCard
          href={`${forecastHref}/practice/${cueCard.id}`}
          title={cueCard.content}
          badges={
            <>
              <Badge variant='secondary'>Part 2</Badge>
              <Badge variant='outline'>{category}</Badge>
            </>
          }
        >
          {cueCard.bulletPoints.length > 0 && (
            <ul className='text-muted-foreground list-disc space-y-1 pl-5 text-sm'>
              {cueCard.bulletPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          )}
        </ForecastLinkCard>

        <section className='space-y-4'>
          <h2 className='text-foreground text-base font-semibold'>
            {t('part3_title')}
          </h2>

          {part3Query.isLoading ? (
            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className='h-16 rounded-xl' />
              ))}
            </div>
          ) : part3.length === 0 ? (
            <p className='text-muted-foreground text-sm'>{t('no_part3_yet')}</p>
          ) : (
            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
              {part3.map((question, index) => (
                <ForecastLinkCard
                  key={question.id}
                  href={`${forecastHref}/practice/${question.id}`}
                  title={question.content}
                  index={index + 1}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  )
}

function CueCardDetailSkeleton() {
  return (
    <div className='space-y-6'>
      <Skeleton className='h-4 w-40' />
      <Skeleton className='h-8 w-2/3' />
      <Skeleton className='h-32 rounded-xl' />
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className='h-16 rounded-xl' />
        ))}
      </div>
    </div>
  )
}
