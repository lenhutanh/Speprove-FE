'use client'

import { ScrollableTabsList } from '@/components/shared/scrollable-tabs-list'
import { TabsTrigger } from '@/components/ui/tabs'
import { PAYMENT_STATUS } from '@/features/billing/payment.constants'
import type { PaymentSummary } from '@/features/billing/payment.type'
import { formatNumber } from '@/utils'

export const ALL_STATUSES = 'all'

const STATUS_TABS = [
  { value: ALL_STATUSES, count: 'total', label: 'Tất cả' },
  {
    value: PAYMENT_STATUS.SUCCESS,
    count: PAYMENT_STATUS.SUCCESS,
    label: 'Thành công',
  },
  {
    value: PAYMENT_STATUS.PENDING,
    count: PAYMENT_STATUS.PENDING,
    label: 'Đang chờ',
  },
  {
    value: PAYMENT_STATUS.CANCELED,
    count: PAYMENT_STATUS.CANCELED,
    label: 'Đã hủy',
  },
  {
    value: PAYMENT_STATUS.EXPIRED,
    count: PAYMENT_STATUS.EXPIRED,
    label: 'Hết hạn',
  },
] as const

export function PaymentStatusTabs({ summary }: { summary?: PaymentSummary }) {
  return (
    <ScrollableTabsList aria-label='Trạng thái giao dịch'>
      {STATUS_TABS.map(({ value, count, label }) => (
        <TabsTrigger key={value} value={value}>
          {label}{' '}
          {summary && (
            <span className='text-muted-foreground text-xs tabular-nums'>
              {formatNumber(summary[count])}
            </span>
          )}
        </TabsTrigger>
      ))}
    </ScrollableTabsList>
  )
}
