'use client'

import { Container } from '@/components/layout'
import { EmptyState } from '@/components/shared/empty-state'
import { FilterBar } from '@/components/shared/filter-bar'
import { AppPagination } from '@/components/shared/pagination'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ForecastCardSkeleton } from '@/features/forecast/components/forecast-card'
import {
  FORECAST_LIMITS,
  latestForecastYear,
} from '@/features/forecast/forecast.constants'
import { useQueryParams, useValidatedSearchParams } from '@/hooks'
import { useRouter } from '@/i18n/navigation'
import { useForecastListQuery } from '@/queries'
import { forecastListQuerySchema } from '@/validations'
import { keepPreviousData } from '@tanstack/react-query'
import { FolderOpen } from 'lucide-react'
import { useTranslations } from 'next-intl'
import ForecastList from './_components/forecast-list'

const ALL_VALUE = 'ALL'

export default function ForecastPage() {
  const t = useTranslations('forecast')
  const router = useRouter()
  const { createQueryString } = useQueryParams()
  const {
    params: { limit, page, search, year, sortOrder },
  } = useValidatedSearchParams(forecastListQuerySchema)

  const currentYear = latestForecastYear()
  const yearOptions = Array.from(
    { length: currentYear - FORECAST_LIMITS.YEAR_MIN + 1 },
    (_, index) => currentYear - index,
  )

  const updateFilterParam = (key: string, value: string) => {
    router.replace(
      createQueryString({
        [key]: value === ALL_VALUE ? '' : value,
        page: '1',
      }),
    )
  }

  const forecastListQuery = useForecastListQuery({
    params: { limit, page, search, year, sortOrder },
    enabled: true,
    placeholderData: keepPreviousData,
  })
  const forecasts = forecastListQuery?.data?.data || []
  const isLoading = forecastListQuery.isLoading

  return (
    <Container contentClassName='space-y-6'>
      <FilterBar>
        <Select
          value={year ? String(year) : ALL_VALUE}
          onValueChange={(value) => updateFilterParam('year', value)}
        >
          <SelectTrigger className='w-32'>
            <SelectValue placeholder='Năm' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>Tất cả năm</SelectItem>
            {yearOptions.map((item) => (
              <SelectItem key={item} value={String(item)}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={sortOrder}
          onValueChange={(value) => updateFilterParam('sortOrder', value)}
        >
          <SelectTrigger className='w-36'>
            <SelectValue placeholder='Sắp xếp' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='desc'>Mới nhất</SelectItem>
            <SelectItem value='asc'>Cũ nhất</SelectItem>
          </SelectContent>
        </Select>
      </FilterBar>
      {isLoading ? (
        <ForecastListSkeleton />
      ) : forecasts.length > 0 ? (
        <>
          <ForecastList forecasts={forecasts} />
          <AppPagination meta={forecastListQuery?.data?.meta} />
        </>
      ) : (
        <EmptyState
          icon={<FolderOpen className='size-5' />}
          title={t('no_forecasts_yet')}
        />
      )}
    </Container>
  )
}

function ForecastListSkeleton() {
  return (
    <div className='grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
      {Array.from({ length: 8 }).map((_, i) => (
        <ForecastCardSkeleton key={i} />
      ))}
    </div>
  )
}
