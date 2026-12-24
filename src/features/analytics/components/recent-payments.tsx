'use client'

import { DataTable } from '@/components/shared/data-table'
import { getPaymentColumns } from '@/features/billing/components/admin/payment-columns'
import { PaymentDetailDialog } from '@/features/billing/components/admin/payment-detail-dialog'
import { useAdminPaymentListQuery } from '@/features/billing/payment.query'
import type { AdminPayment } from '@/features/billing/payment.type'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { useState } from 'react'
import { StatsBlock, TABLE_IN_BLOCK } from './stats-block'

const RECENT_COUNT = 5

export function RecentPayments() {
  const recent = useAdminPaymentListQuery({ limit: RECENT_COUNT })
  const [viewing, setViewing] = useState<AdminPayment | null>(null)

  return (
    <>
      <StatsBlock
        title='Giao dịch mới nhất'
        isTable
        action={
          <Link
            href={route.adminPayments}
            className='text-primary font-semibold underline underline-offset-3'
          >
            Xem hết
          </Link>
        }
        result={recent}
        isEmpty={(payments) => payments.length === 0}
        emptyText='Chưa có giao dịch nào'
      >
        {(payments) => (
          <DataTable
            columns={getPaymentColumns(setViewing)}
            data={payments}
            className={TABLE_IN_BLOCK}
          />
        )}
      </StatsBlock>
      <PaymentDetailDialog
        key={viewing?.id}
        payment={viewing}
        onClose={() => setViewing(null)}
      />
    </>
  )
}
