'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { FilterBar } from '@/components/shared/filter-bar'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { AppPagination } from '@/components/shared/pagination'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DEFAULT_PAGE_SIZE, FORECAST_STATUS } from '@/constants'
import { useRouter } from '@/i18n/navigation'
import route from '@/routes'
import type { ForecastStatus } from '@/types'
import { FileUp, Inbox, Plus } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import {
  FORECAST_LIMITS,
  FORECAST_PERMISSION,
  FORECAST_STATUS_LABELS,
  latestForecastYear,
} from '../../forecast.constants'
import { useAdminForecastList } from '../../forecast.queries'
import { ForecastCard, ForecastCardSkeleton } from '../forecast-card'
import { ForecastFormDialog } from './forecast-form-dialog'
import { ForecastImportDialog } from './forecast-import-dialog'

const ALL_VALUE = 'ALL'

export function ForecastListView() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const search = searchParams.get('search') || undefined
  const rawStatus = searchParams.get('status')
  const status =
    rawStatus &&
    Object.values(FORECAST_STATUS).includes(rawStatus as ForecastStatus)
      ? (rawStatus as ForecastStatus)
      : undefined
  const maxYear = latestForecastYear()
  const yearOptions = Array.from(
    { length: maxYear - FORECAST_LIMITS.YEAR_MIN + 1 },
    (_, index) => maxYear - index,
  )
  const rawYear = Number(searchParams.get('year'))
  const year =
    rawYear >= FORECAST_LIMITS.YEAR_MIN && rawYear <= maxYear
      ? rawYear
      : undefined

  const [formOpen, setFormOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)

  const { data, isLoading } = useAdminForecastList({
    page,
    limit: DEFAULT_PAGE_SIZE,
    search,
    status,
    year,
  })

  const updateParam = (key: string, value?: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (!value || value === ALL_VALUE) {
      params.delete(key)
    } else {
      params.set(key, value)
    }
    params.delete('page')
    const queryString = params.toString()
    router.replace(
      queryString
        ? `${route.adminForecasts}?${queryString}`
        : route.adminForecasts,
    )
  }

  const forecasts = data?.data ?? []
  const meta = data?.meta

  return (
    <div className='min-w-0 space-y-6'>
      <PageHeader
        title='Quản lý Forecast'
        description='Tạo, nhập nội dung và quản lý trạng thái các bộ đề Forecast theo quý.'
      />

      <FilterBar
        searchPlaceholder='Tìm theo tên Forecast...'
        actions={
          <HasPermission permission={FORECAST_PERMISSION.CREATE}>
            <Button variant='outline' onClick={() => setImportOpen(true)}>
              <FileUp className='size-4' />
              Import JSON
            </Button>
            <Button onClick={() => setFormOpen(true)}>
              <Plus className='size-4' />
              Tạo Forecast
            </Button>
          </HasPermission>
        }
      >
        <Select
          value={status ?? ALL_VALUE}
          onValueChange={(value) => updateParam('status', value)}
        >
          <SelectTrigger className='w-40'>
            <SelectValue placeholder='Trạng thái' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>Tất cả trạng thái</SelectItem>
            {Object.values(FORECAST_STATUS).map((item) => (
              <SelectItem key={item} value={item}>
                {FORECAST_STATUS_LABELS[item]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={year ? String(year) : ALL_VALUE}
          onValueChange={(value) => updateParam('year', value)}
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
      </FilterBar>

      {isLoading ? (
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
          {Array.from({ length: 8 }).map((_, index) => (
            <ForecastCardSkeleton key={index} />
          ))}
        </div>
      ) : forecasts.length === 0 ? (
        <EmptyState
          icon={<Inbox className='size-5' />}
          title='Chưa có Forecast nào'
          description='Tạo Forecast mới hoặc điều chỉnh bộ lọc để tìm kiếm.'
        />
      ) : (
        <div className='space-y-4'>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
            {forecasts.map((forecast) => (
              <ForecastCard
                key={forecast.id}
                forecast={forecast}
                href={`${route.adminForecasts}/${forecast.id}`}
                badge={<StatusBadge status={forecast.status} />}
              />
            ))}
          </div>

          {meta && meta.totalPages > 1 && <AppPagination meta={meta} />}
        </div>
      )}

      <ForecastFormDialog open={formOpen} onOpenChange={setFormOpen} />

      <ForecastImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        onImported={(id) => router.push(`${route.adminForecasts}/${id}`)}
      />
    </div>
  )
}
