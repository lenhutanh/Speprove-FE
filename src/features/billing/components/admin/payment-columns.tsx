'use client'

import type { DataTableColumn } from '@/components/shared/data-table'
import { RowActions } from '@/components/shared/row-actions'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { AccountIdentity } from '@/features/account/components/admin/account-link'
import type { AdminPayment } from '@/features/billing/payment.type'
import { formatDateTime } from '@/utils'
import { Eye } from 'lucide-react'

export const getPaymentColumns = (
  onView: (payment: AdminPayment) => void,
): DataTableColumn<AdminPayment>[] => [
  {
    id: 'orderCode',
    header: 'Mã đơn',
    cell: (payment) => (
      <Button
        type='button'
        variant='link'
        className='h-auto p-0 tabular-nums'
        aria-label={`Xem chi tiết đơn ${payment.orderCode}`}
        onClick={() => onView(payment)}
      >
        {payment.orderCode}
      </Button>
    ),
  },
  {
    id: 'user',
    header: 'Tài khoản',
    cell: ({ user }) =>
      user ? (
        <AccountIdentity account={user} />
      ) : (
        <span className='text-muted-foreground'>Không còn tài khoản</span>
      ),
  },
  {
    id: 'amount',
    header: 'Số tiền',
    cellClassName: 'tabular-nums',
    cell: (payment) => `${payment.amount.toLocaleString('vi-VN')}đ`,
  },
  {
    id: 'points',
    header: 'Credit',
    headerClassName: 'hidden md:table-cell',
    cellClassName: 'hidden tabular-nums md:table-cell',
    cell: (payment) => payment.points.toLocaleString('vi-VN'),
  },
  {
    id: 'status',
    header: 'Trạng thái',
    cell: (payment) => <StatusBadge status={payment.status} />,
  },
  {
    id: 'createdAt',
    header: 'Ngày tạo',
    headerClassName: 'hidden lg:table-cell',
    cellClassName: 'text-muted-foreground hidden lg:table-cell',
    cell: (payment) => formatDateTime(payment.createdAt),
  },
  {
    id: 'paidAt',
    header: 'Ghi nhận lúc',
    headerClassName: 'hidden lg:table-cell',
    cellClassName: 'text-muted-foreground hidden lg:table-cell',
    cell: (payment) => formatDateTime(payment.paidAt) || '-',
  },
  {
    id: 'actions',
    header: '',
    headerClassName: 'w-12',
    cell: (payment) => (
      <RowActions
        items={[
          { label: 'Xem chi tiết', icon: Eye, onClick: () => onView(payment) },
        ]}
        ariaLabel={`Thao tác với đơn ${payment.orderCode}`}
      />
    ),
  },
]
