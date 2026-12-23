'use client'

import { DataTable } from '@/components/shared/data-table'
import { ErrorState } from '@/components/shared/error-state'
import { Button } from '@/components/ui/button'
import { getPaymentColumns } from '@/features/billing/components/admin/payment-columns'
import { PaymentDetailDialog } from '@/features/billing/components/admin/payment-detail-dialog'
import { useAdminPaymentListQuery } from '@/features/billing/payment.query'
import type { AdminPayment } from '@/features/billing/payment.type'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { useState } from 'react'

const RECENT_COUNT = 5

export function RecentPayments() {
  const { data, isLoading, isError, refetch } = useAdminPaymentListQuery({
    limit: RECENT_COUNT,
  })
  const [viewing, setViewing] = useState<AdminPayment | null>(null)

  return (
    <section className='min-w-0 space-y-3'>
      <div className='flex items-center justify-between gap-4'>
        <h2 className='font-semibold'>Giao dịch gần đây</h2>
        <Button asChild variant='outline' size='sm'>
          <Link href={route.adminPayments}>Xem tất cả</Link>
        </Button>
      </div>
      {isError ? (
        <ErrorState title='Không tải được giao dịch' onRetry={refetch} />
      ) : (
        <DataTable
          columns={getPaymentColumns(setViewing)}
          data={data?.data ?? []}
          isLoading={isLoading}
          onRowClick={setViewing}
          skeletonRows={RECENT_COUNT}
          emptyTitle='Chưa có giao dịch nào'
          getRowId={(payment) => payment.id}
        />
      )}
      <PaymentDetailDialog
        key={viewing?.id}
        payment={viewing}
        onOpenChange={(open) => !open && setViewing(null)}
      />
    </section>
  )
}
