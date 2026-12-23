'use client'

import type { DataTableColumn } from '@/components/shared/data-table'
import { RowActions } from '@/components/shared/row-actions'
import { StatusBadge } from '@/components/shared/status-badge'
import { AccountIdentity } from '@/features/account/components/admin/account-identity'
import type { AdminPayment } from '@/features/billing/payment.type'
import { formatDateTime, formatNumber, formatVnd } from '@/utils'
import { Eye } from 'lucide-react'

export const getPaymentColumns = (
  onView: (payment: AdminPayment) => void,
): DataTableColumn<AdminPayment>[] => [
  {
    id: 'orderCode',
    header: 'Mã đơn',
    cellClassName: 'font-medium tabular-nums',
    cell: (payment) => payment.orderCode,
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
    cell: (payment) => formatVnd(payment.amount),
  },
  {
    id: 'points',
    header: 'Credit',
    headerClassName: 'hidden md:table-cell',
    cellClassName: 'hidden tabular-nums md:table-cell',
    cell: (payment) => formatNumber(payment.points),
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
