'use client'

import { DataTable } from '@/components/shared/data-table'
import { ErrorState } from '@/components/shared/error-state'
import { FilterBar } from '@/components/shared/filter-bar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DEFAULT_PAGE_SIZE } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { CREDIT_LOG_KIND_LABEL } from '@/features/billing/credit-log.constants'
import { useAdminCreditLogListQuery } from '@/features/billing/credit-log.query'
import type { CreditLogItem } from '@/features/billing/credit-log.type'
import { usePermission, useQueryParams } from '@/hooks'
import { getCreditLogColumns } from './credit-log-columns'

const ALL_KINDS = 'all'
const KINDS = Object.keys(CREDIT_LOG_KIND_LABEL) as CreditLogItem['refType'][]

export function CreditLogListView({ userId }: { userId: string }) {
  const { can } = usePermission()
  const { paramsObj, setQueryParams } = useQueryParams()

  const search = paramsObj.search?.trim() || undefined
  const refType = KINDS.find((kind) => kind === paramsObj.refType)
  const page = Number(paramsObj.page)
  const hasFilter = Boolean(search || refType)

  const { data, isLoading, isError, refetch } = useAdminCreditLogListQuery({
    userId,
    search,
    refType,
    page: Number.isInteger(page) && page > 1 ? page : undefined,
    limit: DEFAULT_PAGE_SIZE,
  })

  return (
    <section className='space-y-4'>
      <h2 className='text-base font-semibold'>Lịch sử credit</h2>

      <FilterBar searchPlaceholder='Tìm theo nội dung...'>
        <Select
          value={refType ?? ALL_KINDS}
          onValueChange={(value) =>
            setQueryParams(
              { refType: value === ALL_KINDS ? null : value },
              { replace: true },
            )
          }
        >
          <SelectTrigger className='w-44' aria-label='Loại'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_KINDS}>Tất cả loại</SelectItem>
            {KINDS.map((kind) => (
              <SelectItem key={kind} value={kind}>
                {CREDIT_LOG_KIND_LABEL[kind]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FilterBar>

      {isError ? (
        <ErrorState title='Không tải được lịch sử credit' onRetry={refetch} />
      ) : (
        <DataTable
          columns={getCreditLogColumns(can(PERMISSION.PAYMENT.LIST))}
          data={data?.data ?? []}
          meta={data?.meta}
          isLoading={isLoading}
          emptyTitle={
            hasFilter
              ? 'Không có dòng nào phù hợp'
              : 'Chưa có thay đổi credit nào'
          }
          emptyDescription={
            hasFilter ? 'Thử đổi từ khóa hoặc bộ lọc.' : undefined
          }
          getRowId={(item) => item.id}
        />
      )}
    </section>
  )
}
