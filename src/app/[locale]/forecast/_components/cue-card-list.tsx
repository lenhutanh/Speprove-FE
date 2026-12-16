'use client'

import { AppPagination } from '@/components/shared/pagination'
import { Badge } from '@/components/ui/badge'
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { PART2_CATEGORY_OPTIONS, PART_GROUP } from '@/constants'
import { useValidatedSearchParams } from '@/hooks'
import { useForecastQuestionListQuery } from '@/queries'
import route from '@/routes'
import { getOptionLabel, toSlug } from '@/utils'
import { forecastDetailQuerySchema } from '@/validations'
import { MessageSquareText } from 'lucide-react'
import { useTranslations } from 'next-intl'
import CategoryFilter from './category-filter'
import ForecastLinkCard from './forecast-link-card'

interface CueCardListSectionProps {
  forecastId: string
  forecastSlug: string
}

export default function CueCardListSection({
  forecastId,
  forecastSlug,
}: CueCardListSectionProps) {
  const t = useTranslations('forecast')
  const {
    params: { page, limit, search, category },
  } = useValidatedSearchParams(forecastDetailQuerySchema)
  const { data, isLoading } = useForecastQuestionListQuery({
    params: {
      forecastId,
      part: PART_GROUP.PART2,
      category,
      search,
      page,
      limit,
      sortOrder: 'asc',
    },
    enabled: !!forecastId,
  })

  const cueCards = (data?.data ?? []).filter((question) => question.part === 2)

  return (
    <div className='space-y-6'>
      <CategoryFilter value={category} />

      {isLoading ? (
        <CueCardListSkeleton />
      ) : !cueCards.length ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant='icon'>
              <MessageSquareText className='size-5' />
            </EmptyMedia>
            <EmptyTitle>
              {search || category ? t('no_cue_cards_match') : t('no_cue_cards')}
            </EmptyTitle>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className='space-y-8'>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {cueCards.map((cueCard) => (
              <ForecastLinkCard
                key={cueCard.id}
                href={`${route.forecast}/${forecastSlug}/cue-card/${toSlug(cueCard.content)}.${cueCard.id}`}
                title={cueCard.content}
                meta={
                  <>
                    <Badge variant='outline'>
                      {getOptionLabel(PART2_CATEGORY_OPTIONS, cueCard.category)}
                    </Badge>
                    <span>
                      {t('part3_count', { count: cueCard.part3Count ?? 0 })}
                    </span>
                  </>
                }
              />
            ))}
          </div>

          <AppPagination meta={data?.meta} />
        </div>
      )}
    </div>
  )
}

function CueCardListSkeleton() {
  return (
    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className='h-28 rounded-2xl' />
      ))}
    </div>
  )
}
