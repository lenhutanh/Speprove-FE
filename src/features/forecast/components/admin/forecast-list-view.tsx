'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable, type DataTableColumn } from '@/components/shared/data-table'
import { FilterBar, FilterSelect } from '@/components/shared/filter-bar'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { RowActions } from '@/components/shared/row-actions'
import { RowLink } from '@/components/shared/row-link'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { DEFAULT_PAGE_SIZE, FORECAST_STATUS } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { parsePage } from '@/features/question-bank/question-bank.util'
import { useQueryParams } from '@/hooks'
import { useRouter } from '@/i18n/navigation'
import route from '@/routes'
import { Archive, BookOpen, Check, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import {
  FORECAST_LIMITS,
  FORECAST_STATUS_OPTIONS,
  latestForecastYear,
} from '../../forecast.constants'
import { useAdminForecastList } from '../../forecast.queries'
import type { AdminForecastType } from '../../forecast.types'
import { quarterTitle } from '../../forecast.util'
import {
  FORECAST_ACTION,
  useForecastActions,
} from '../../hooks/use-forecast-actions'
import { ForecastFormDialog } from './forecast-form-dialog'

const FILTER_KEYS = ['search', 'year', 'status'] as const

const getYearOptions = () => {
  const latest = latestForecastYear()
  return Array.from(
    { length: latest - FORECAST_LIMITS.YEAR_MIN + 1 },
    (_, index) => String(latest - index),
  ).map((year) => ({ value: year, label: year }))
}

export function ForecastListView() {
  const router = useRouter()
  const { paramsObj } = useQueryParams()
  const yearOptions = getYearOptions()
  const isKnownYear = yearOptions.some(({ value }) => value === paramsObj.year)

  const { data, isLoading, isError, refetch } = useAdminForecastList({
    search: paramsObj.search?.trim() || undefined,
    status: Object.values(FORECAST_STATUS).find(
      (item) => item === paramsObj.status,
    ),
    year: isKnownYear ? Number(paramsObj.year) : undefined,
    page: parsePage(paramsObj.page),
    limit: DEFAULT_PAGE_SIZE,
  })
  const { request, confirmProps } = useForecastActions()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AdminForecastType | null>(null)

  const openForm = (forecast: AdminForecastType | null) => {
    setEditing(forecast)
    setFormOpen(true)
  }

  const columns: DataTableColumn<AdminForecastType>[] = [
    {
      id: 'name',
      header: 'Bộ đề',
      cell: (forecast) => (
        <>
          <RowLink href={`${route.adminForecasts}/${forecast.id}`}>
            {quarterTitle(forecast)}
          </RowLink>
          <p className='text-muted-foreground text-sm font-normal'>
            {forecast.name}
          </p>
        </>
      ),
    },
    {
      id: 'content',
      header: 'Nội dung',
      wideOnly: true,
      cell: ({ content }) =>
        `${content.topics} chủ đề, ${content.cueCards} cue card`,
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: (forecast) => <StatusBadge status={forecast.status} />,
    },
    {
      id: 'actions',
      header: <span className='sr-only'>Thao tác</span>,
      cell: (forecast) => {
        const isPublished = forecast.status === FORECAST_STATUS.PUBLISHED
        return (
          <RowActions
            ariaLabel={`Tùy chọn của ${quarterTitle(forecast)}`}
            items={[
              {
                label: 'Sửa thông tin',
                icon: Pencil,
                permission: PERMISSION.FORECAST.UPDATE,
                onClick: () => openForm(forecast),
              },
              {
                label: isPublished ? 'Đưa vào lưu trữ' : 'Xuất bản',
                icon: isPublished ? Archive : Check,
                permission: PERMISSION.FORECAST.UPDATE,
                onClick: () =>
                  request(
                    isPublished
                      ? FORECAST_ACTION.ARCHIVE
                      : FORECAST_ACTION.PUBLISH,
                    forecast,
                  ),
              },
              {
                label: 'Xóa bản nháp',
                icon: Trash2,
                permission: PERMISSION.FORECAST.DELETE,
                variant: 'destructive',
                hidden: forecast.status !== FORECAST_STATUS.DRAFT,
                onClick: () => request(FORECAST_ACTION.DELETE, forecast),
              },
            ]}
          />
        )
      },
    },
  ]

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title='Forecast'
        description='Mỗi quý một bộ đề. Người học chỉ thấy bộ đã xuất bản.'
        actions={
          <HasPermission permission={PERMISSION.FORECAST.CREATE}>
            <Button size='touch' onClick={() => openForm(null)}>
              <Plus />
              Tạo bộ đề
            </Button>
          </HasPermission>
        }
      />

      <FilterBar searchPlaceholder='Tìm theo tên'>
        <FilterSelect
          param='year'
          label='Năm'
          allLabel='Mọi năm'
          options={yearOptions}
        />
        <FilterSelect
          param='status'
          label='Trạng thái'
          allLabel='Mọi trạng thái'
          options={FORECAST_STATUS_OPTIONS}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        meta={data?.meta}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        noun='bộ đề'
        filterKeys={FILTER_KEYS}
        emptyIcon={<BookOpen />}
        emptyDescription='Tạo bộ đề trống rồi thêm nội dung, hoặc nhập cả bộ từ JSON.'
      />

      <ForecastFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        forecast={editing}
        onCreated={(id) => router.push(`${route.adminForecasts}/${id}`)}
      />
      <ConfirmDialog {...confirmProps} />
    </div>
  )
}
