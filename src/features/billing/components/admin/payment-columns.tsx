import { Credit } from '@/components/shared/credit'
import type { DataTableColumn } from '@/components/shared/data-table'
import { RowButton } from '@/components/shared/row-link'
import { StatusBadge } from '@/components/shared/status-badge'
import type { AdminPayment } from '@/features/billing/payment.type'
import { nameOrder } from '@/features/billing/payment.util'
import { formatDateTime, formatVnd } from '@/utils'

export const getPaymentColumns = (
  onOpen: (payment: AdminPayment) => void,
): DataTableColumn<AdminPayment>[] => [
  {
    id: 'orderCode',
    header: 'Mã đơn',
    cell: (payment) => (
      <RowButton onClick={() => onOpen(payment)}>
        {nameOrder(payment)}
      </RowButton>
    ),
  },
  {
    id: 'user',
    header: 'Tài khoản',
    wideOnly: true,
    cell: ({ user }) =>
      user?.fullName ?? (
        <span className='text-muted-foreground'>Không còn tài khoản</span>
      ),
  },
  {
    id: 'amount',
    header: 'Số tiền',
    cell: ({ amount }) => formatVnd(amount),
  },
  {
    id: 'points',
    header: 'Credit',
    wideOnly: true,
    cell: ({ points }) => <Credit amount={points} />,
  },
  {
    id: 'createdAt',
    header: 'Tạo lúc',
    wideOnly: true,
    cell: ({ createdAt }) => formatDateTime(createdAt),
  },
  {
    id: 'status',
    header: 'Trạng thái',
    cell: ({ status }) => <StatusBadge status={status} />,
  },
]
