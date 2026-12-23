'use client'

import { useBreadcrumbLabel } from '@/components/layout/breadcrumb-label'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { HasPermission } from '@/components/shared/has-permission'
import { StatusBadge } from '@/components/shared/status-badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { HTTP_STATUS } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { CreditLogListView } from '@/features/billing/components/admin/credit-log-list-view'
import { Link } from '@/i18n/navigation'
import { isApiError } from '@/lib/api-error'
import route from '@/routes'
import { formatDate } from '@/utils'
import { CreditCard } from 'lucide-react'
import { useAdminAccountQuery } from '../../account.query'

const NOT_FOUND = 'Không tìm thấy tài khoản'
const NOT_FOUND_STATUSES: readonly number[] = [
  HTTP_STATUS.NOT_FOUND,
  HTTP_STATUS.UNPROCESSABLE_ENTITY,
]

export function AccountDetailView({ accountId }: { accountId: string }) {
  const { data, isLoading, error, refetch } = useAdminAccountQuery(accountId)
  const account = data?.data
  const isNotFound =
    isApiError(error) && NOT_FOUND_STATUSES.includes(error.status)

  useBreadcrumbLabel(account?.fullName ?? (isNotFound ? NOT_FOUND : undefined))

  if (isLoading) {
    return (
      <div className='space-y-6'>
        <Skeleton className='h-32 w-full rounded-xl' />
        <Skeleton className='h-64 w-full rounded-xl' />
      </div>
    )
  }

  if (!account) {
    return isNotFound ? (
      <EmptyState title={NOT_FOUND} />
    ) : (
      <ErrorState title='Không tải được tài khoản' onRetry={refetch} />
    )
  }

  const facts = [
    {
      label: 'Số dư',
      value: `${account.balance.toLocaleString('vi-VN')} credit`,
    },
    { label: 'Nhóm', value: account.group?.name ?? '-' },
    { label: 'Ngày tham gia', value: formatDate(account.createdAt) },
  ]

  return (
    <div className='min-w-0 space-y-6'>
      <div className='bg-card border-border space-y-4 rounded-xl border p-4 sm:p-5'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
          <div className='flex min-w-0 items-center gap-3'>
            <Avatar className='size-12'>
              <AvatarImage src={account.avatarUrl || undefined} alt='' />
              <AvatarFallback>
                {account.fullName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className='min-w-0'>
              <div className='flex flex-wrap items-center gap-2'>
                <h1 className='truncate text-xl font-semibold sm:text-2xl'>
                  {account.fullName}
                </h1>
                <StatusBadge status={account.status} />
              </div>
              <p className='text-muted-foreground truncate text-sm'>
                {account.email}
              </p>
            </div>
          </div>
          <HasPermission permission={PERMISSION.PAYMENT.LIST}>
            <Button variant='outline' asChild>
              <Link
                href={`${route.adminPayments}?search=${encodeURIComponent(account.email)}`}
              >
                <CreditCard className='size-4' />
                Xem giao dịch
              </Link>
            </Button>
          </HasPermission>
        </div>

        <dl className='border-border grid gap-4 border-t pt-4 text-sm sm:grid-cols-3'>
          {facts.map(({ label, value }) => (
            <div key={label}>
              <dt className='text-muted-foreground'>{label}</dt>
              <dd className='font-medium tabular-nums'>{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <HasPermission permission={PERMISSION.CREDIT_LOG.LIST}>
        <CreditLogListView userId={account.id} />
      </HasPermission>
    </div>
  )
}
