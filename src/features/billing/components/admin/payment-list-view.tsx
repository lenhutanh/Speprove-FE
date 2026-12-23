'use client'

import { DataTable } from '@/components/shared/data-table'
import { ErrorState } from '@/components/shared/error-state'
import { PageHeader } from '@/components/shared/page-header'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { HTTP_STATUS } from '@/constants'
import { usePaymentFilters } from '@/features/billing/hooks/use-payment-filters'
import {
  useAdminPaymentListQuery,
  usePaymentSummaryQuery,
} from '@/features/billing/payment.query'
import type { AdminPayment } from '@/features/billing/payment.type'
import { isApiError } from '@/lib/api-error'
import { useState } from 'react'
import { getPaymentColumns } from './payment-columns'
import { PaymentDetailDialog } from './payment-detail-dialog'
import { PaymentFilterBar } from './payment-filter-bar'
import { ALL_STATUSES, PaymentStatusTabs } from './payment-status-tabs'

export function PaymentListView() {
  const filters = usePaymentFilters()
  const { query, summaryQuery, isRangeInvalid, hasFilter, setStatus } = filters
  const { data, isLoading, isError, error, refetch } = useAdminPaymentListQuery(
    query,
    !isRangeInvalid,
  )
  const summary = usePaymentSummaryQuery(summaryQuery, !isRangeInvalid)
  const [viewing, setViewing] = useState<AdminPayment | null>(null)

  const isSearchTooBroad =
    isApiError(error) && error.status === HTTP_STATUS.BAD_REQUEST
  const tab = query.status ?? ALL_STATUSES
  const columns = getPaymentColumns(setViewing)

  return (
    <div className='min-w-0 space-y-6'>
      <PageHeader
        title='Giao dịch'
        description='Tìm giao dịch nạp credit và kiểm tra lại giao dịch chưa được cộng credit.'
      />

      <Tabs
        value={tab}
        onValueChange={(value) =>
          setStatus(value === ALL_STATUSES ? null : value)
        }
        className='min-w-0 gap-4'
      >
        <PaymentStatusTabs
          summary={summary.isError ? undefined : summary.data?.data}
        />
        <PaymentFilterBar filters={filters} />

        <TabsContent value={tab} className='min-w-0'>
          {isError ? (
            <ErrorState
              title={
                isSearchTooBroad
                  ? 'Từ khóa khớp quá nhiều tài khoản, hãy nhập cụ thể hơn'
                  : 'Không tải được danh sách giao dịch'
              }
              onRetry={isSearchTooBroad ? undefined : refetch}
            />
          ) : (
            <DataTable
              columns={columns}
              data={data?.data ?? []}
              meta={data?.meta}
              isLoading={isLoading}
              onRowClick={setViewing}
              emptyTitle={
                hasFilter
                  ? 'Không có giao dịch phù hợp'
                  : 'Chưa có giao dịch nào'
              }
              emptyDescription={
                hasFilter ? 'Thử đổi từ khóa hoặc bộ lọc.' : undefined
              }
              getRowId={(payment) => payment.id}
            />
          )}
        </TabsContent>
      </Tabs>

      <PaymentDetailDialog
        key={viewing?.id}
        payment={viewing}
        onOpenChange={(open) => !open && setViewing(null)}
      />
    </div>
  )
}
