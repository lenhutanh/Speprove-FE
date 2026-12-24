'use client'

import { DataTable } from '@/components/shared/data-table'
import { DateRangePicker } from '@/components/shared/date-range-picker'
import { EmptyState } from '@/components/shared/empty-state'
import { FilterBar, FilterSelect } from '@/components/shared/filter-bar'
import { PageHeader } from '@/components/shared/page-header'
import { HTTP_STATUS } from '@/constants'
import {
  PAYMENT_FILTER_KEYS,
  usePaymentFilters,
} from '@/features/billing/hooks/use-payment-filters'
import { PAYMENT_STATUS_OPTIONS } from '@/features/billing/payment.constants'
import {
  useAdminPaymentListQuery,
  usePaymentSummaryQuery,
} from '@/features/billing/payment.query'
import type { AdminPayment } from '@/features/billing/payment.type'
import { isApiError } from '@/lib/api-error'
import { formatNumber } from '@/utils'
import { CreditCard, Search } from 'lucide-react'
import { useState } from 'react'
import { getPaymentColumns } from './payment-columns'
import { PaymentDetailDialog } from './payment-detail-dialog'

export function PaymentListView() {
  const { query, summaryQuery, range, isRangeInvalid, setRange } =
    usePaymentFilters()
  const { data, isLoading, isError, error, refetch } = useAdminPaymentListQuery(
    query,
    !isRangeInvalid,
  )
  const summary = usePaymentSummaryQuery(summaryQuery, !isRangeInvalid)
  const [viewing, setViewing] = useState<AdminPayment | null>(null)

  const counts = summary.isError ? undefined : summary.data?.data
  const withCount = (label: string, count?: number) =>
    count === undefined ? label : `${label} (${formatNumber(count)})`
  const isSearchTooBroad =
    isApiError(error) && error.status === HTTP_STATUS.BAD_REQUEST

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title='Giao dịch'
        description='Tìm giao dịch nạp và kiểm tra lại giao dịch chưa ghi nhận.'
      />

      <div className='space-y-2'>
        <FilterBar searchPlaceholder='Mã đơn, email hoặc tên'>
          <FilterSelect
            param='status'
            label='Trạng thái'
            allLabel={withCount('Mọi trạng thái', counts?.total)}
            options={PAYMENT_STATUS_OPTIONS.map(({ value, label }) => ({
              value,
              label: withCount(label, counts?.[value]),
            }))}
          />
          <DateRangePicker
            value={range}
            onChange={setRange}
            isInvalid={isRangeInvalid}
            className='bg-card h-11 w-full rounded-xl text-base'
          />
        </FilterBar>
        {isRangeInvalid && (
          <p role='alert' className='text-destructive text-sm'>
            Ngày bắt đầu phải trước hoặc trùng ngày kết thúc.
          </p>
        )}
      </div>

      {isSearchTooBroad ? (
        <EmptyState
          icon={<Search />}
          title='Từ khóa khớp quá nhiều tài khoản'
          description='Nhập thêm vài chữ của tên, email hoặc mã đơn.'
          className='border-solid'
        />
      ) : (
        <DataTable
          columns={getPaymentColumns(setViewing)}
          data={data?.data ?? []}
          meta={data?.meta}
          isLoading={isLoading}
          isError={isError}
          onRetry={refetch}
          noun='giao dịch'
          filterKeys={PAYMENT_FILTER_KEYS}
          emptyIcon={<CreditCard />}
        />
      )}

      <PaymentDetailDialog
        key={viewing?.id}
        payment={viewing}
        onClose={() => setViewing(null)}
      />
    </div>
  )
}
