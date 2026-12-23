'use client'

import { Container } from '@/components/layout'
import { ErrorState } from '@/components/shared/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import { PART_GROUP } from '@/constants'
import { quarterTitle } from '@/features/forecast/forecast.util'
import { useSetUnits } from '@/features/forecast/use-set-units'
import { usePracticeSummaryQuery } from '@/features/practice/attempt.query'
import { useQueryParams, useValidatedSearchParams } from '@/hooks'
import { Link } from '@/i18n/navigation'
import { isApiError } from '@/lib/api-error'
import { useForecastQuery } from '@/queries'
import route from '@/routes'
import { forecastDetailQuerySchema } from '@/validations'
import { cn } from 'cn'
import { ChevronLeft } from 'lucide-react'
import { notFound, useParams } from 'next/navigation'
import { QuarterBadge } from './quarter-badge'
import { SetFilters } from './set-filters'
import { UnitDetail } from './unit-detail'
import { UnitList } from './unit-list'

export default function SetView() {
  const { forecastSlug } = useParams<{ forecastSlug: string }>()
  const forecastId = forecastSlug.split('.')[1]
  const { params } = useValidatedSearchParams(forecastDetailQuerySchema)
  const { setQueryParams } = useQueryParams()
  const isCueCard = params.part === PART_GROUP.PART2
  const onlyNew = params.unpracticed === '1'

  const forecastQuery = useForecastQuery(forecastId)
  const forecast = forecastQuery.data?.data
  const { units, isError, refetch } = useSetUnits(forecastId, isCueCard)
  const summaryQuery = usePracticeSummaryQuery(forecastId)
  const summary = summaryQuery.data?.data

  if (isApiError(forecastQuery.error) && forecastQuery.error.status < 500) {
    notFound()
  }
  if (forecastQuery.isError || isError) {
    return (
      <Container className='flex flex-1 flex-col'>
        <ErrorState
          title='Chưa tải được bộ đề'
          onRetry={() => {
            void forecastQuery.refetch()
            void refetch()
          }}
        />
      </Container>
    )
  }

  const marks = new Map(summary?.units.map((unit) => [unit.unitId, unit]))
  const search = params.search?.trim().toLowerCase() ?? ''
  const isWaiting = !units || (onlyNew && summaryQuery.isLoading)
  const shown = (units ?? []).filter(({ unitId, name, cueCard }) => {
    const mark = marks.get(unitId)
    return (
      name.toLowerCase().includes(search) &&
      (!params.category || !cueCard || cueCard.category === params.category) &&
      !(onlyNew && mark && mark.practiced === mark.total)
    )
  })
  const opened = shown.find(({ id }) => id === params.unit)
  const selected = opened ?? shown.at(0)

  return (
    <Container className='py-5 lg:py-7' contentClassName='space-y-6'>
      <div className={cn('space-y-1', opened && 'max-lg:hidden')}>
        <Link
          href={route.forecast}
          className='text-primary inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold hover:underline'
        >
          <ChevronLeft className='size-4.5' aria-hidden />
          Tất cả bộ đề
        </Link>
        {forecast ? (
          <div className='flex flex-wrap items-center gap-x-3.5 gap-y-2'>
            <h1 className='text-2xl font-bold tracking-tight lg:text-3xl'>
              {quarterTitle(forecast)}
            </h1>
            <QuarterBadge forecast={forecast} />
          </div>
        ) : (
          <Skeleton className='h-9 w-48 rounded-lg' />
        )}
      </div>
      <SetFilters
        isCueCard={isCueCard}
        category={params.category}
        onlyNew={summary ? onlyNew : undefined}
        onChange={(next) => setQueryParams(next, { replace: true })}
        className={cn(opened && 'max-lg:hidden')}
      />
      {isWaiting ? (
        <div className='grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]'>
          <Skeleton className='h-80 rounded-xl' />
          <Skeleton className='h-96 rounded-xl max-lg:hidden' />
        </div>
      ) : (
        <div className='grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]'>
          <UnitList
            units={shown}
            marks={marks}
            selectedId={selected?.id}
            isFiltered={Boolean(search || params.category || onlyNew)}
            isCueCard={isCueCard}
            onSelect={(unit) => setQueryParams({ unit })}
            className={cn(opened && 'max-lg:hidden')}
          />
          {selected && (
            <UnitDetail
              key={selected.id}
              forecastId={forecastId}
              forecastSlug={forecastSlug}
              unit={selected}
              practiced={summary?.questions}
              onlyNew={onlyNew}
              onBack={() => setQueryParams({ unit: null }, { replace: true })}
              className={cn(!opened && 'max-lg:hidden')}
            />
          )}
        </div>
      )}
    </Container>
  )
}
