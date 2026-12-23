'use client'

import type { DataTableColumn } from '@/components/shared/data-table'
import { AccountLink } from '@/features/account/components/admin/account-link'
import { CREDIT_LOG_KIND_LABEL } from '@/features/billing/credit-log.constants'
import type { AdminCreditLogItem } from '@/features/billing/credit-log.type'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { formatDateTime } from '@/utils'
import { cn } from 'cn'

const renderActor = ({ actor }: AdminCreditLogItem) => {
  if (!actor) return 'Hệ thống'
  if (!actor.fullName) return 'Tài khoản đã xóa'
  return <AccountLink id={actor.id} fullName={actor.fullName} />
}

export const getCreditLogColumns = (
  canListPayments: boolean,
): DataTableColumn<AdminCreditLogItem>[] => [
  {
    id: 'createdAt',
    header: 'Thời gian',
    cellClassName: 'text-muted-foreground',
    cell: (item) => formatDateTime(item.createdAt),
  },
  {
    id: 'description',
    header: 'Nội dung',
    cell: (item) => (
      <div className='min-w-0'>
        <p>{item.description}</p>
        {item.orderCode && (
          <p className='text-muted-foreground text-xs tabular-nums'>
            Mã đơn:{' '}
            {canListPayments ? (
              <Link
                href={`${route.adminPayments}?search=${item.orderCode}`}
                className='text-primary hover:underline'
              >
                {item.orderCode}
              </Link>
            ) : (
              item.orderCode
            )}
          </p>
        )}
      </div>
    ),
  },
  {
    id: 'kind',
    header: 'Loại',
    headerClassName: 'hidden md:table-cell',
    cellClassName: 'hidden md:table-cell',
    cell: (item) => CREDIT_LOG_KIND_LABEL[item.refType] ?? '-',
  },
  {
    id: 'amount',
    header: 'Thay đổi',
    cell: (item) => (
      <span
        className={cn(
          'font-semibold tabular-nums',
          item.type === 'plus'
            ? 'text-emerald-600 dark:text-emerald-400'
            : 'text-amber-600 dark:text-amber-400',
        )}
      >
        {item.type === 'plus' ? '+' : '-'}
        {item.amount.toLocaleString('vi-VN')}
      </span>
    ),
  },
  {
    id: 'balanceAfter',
    header: 'Số dư sau',
    cellClassName: 'tabular-nums',
    cell: (item) => item.balanceAfter.toLocaleString('vi-VN'),
  },
  {
    id: 'actor',
    header: 'Thực hiện bởi',
    headerClassName: 'hidden md:table-cell',
    cellClassName: 'hidden md:table-cell',
    cell: renderActor,
  },
]
