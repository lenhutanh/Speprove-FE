'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable } from '@/components/shared/data-table'
import { ErrorState } from '@/components/shared/error-state'
import { PageHeader } from '@/components/shared/page-header'
import { PERMISSION } from '@/constants/permission'
import { useAuth, usePermission } from '@/hooks'
import { useRouter } from '@/i18n/navigation'
import route from '@/routes'
import { useState } from 'react'
import { useAdminAccountListQuery } from '../../account.query'
import type { AdminAccount } from '../../account.type'
import { useAccountStatusAction } from '../../hooks/use-account-actions'
import { useAccountFilters } from '../../hooks/use-account-filters'
import { useCanHold } from '../../hooks/use-can-hold'
import { getAccountColumns } from './account-columns'
import { AccountFilterBar } from './account-filter-bar'
import { AccountGroupDialog } from './account-group-dialog'

export function AccountListView() {
  const router = useRouter()
  const { user } = useAuth()
  const { can } = usePermission()
  const { isSuperAdmin } = useCanHold()
  const canListGroups = can(PERMISSION.GROUP.LIST)
  const filters = useAccountFilters()
  const { data, isLoading, isError, refetch } = useAdminAccountListQuery(
    filters.query,
  )
  const { request, confirmProps } = useAccountStatusAction()
  const [movingAccount, setMovingAccount] = useState<AdminAccount | null>(null)

  const firstIndex = ((data?.meta?.page ?? 1) - 1) * (data?.meta?.limit ?? 0)
  const columns = getAccountColumns({
    currentUserId: user?.id,
    isSuperAdmin,
    canListGroups,
    firstIndex,
    onView: (account) => router.push(`${route.adminAccounts}/${account.id}`),
    onToggleStatus: request,
    onChangeGroup: setMovingAccount,
  })

  return (
    <div className='min-w-0 space-y-6'>
      <PageHeader
        title='Tài khoản'
        description='Xem tài khoản, khóa hoặc mở khóa và đổi nhóm. Khóa tài khoản sẽ đăng xuất người đó ngay.'
      />

      <AccountFilterBar filters={filters} canListGroups={canListGroups} />

      {isError ? (
        <ErrorState
          title='Không tải được danh sách tài khoản'
          onRetry={refetch}
        />
      ) : (
        <DataTable
          columns={columns}
          data={data?.data ?? []}
          meta={data?.meta}
          isLoading={isLoading}
          emptyTitle={
            filters.hasFilter
              ? 'Không có tài khoản phù hợp'
              : 'Chưa có tài khoản nào'
          }
          emptyDescription={
            filters.hasFilter ? 'Thử đổi từ khóa hoặc bộ lọc.' : undefined
          }
          getRowId={(account) => account.id}
        />
      )}

      {canListGroups && (
        <AccountGroupDialog
          key={movingAccount?.id}
          account={movingAccount}
          onOpenChange={(open) => !open && setMovingAccount(null)}
        />
      )}

      <ConfirmDialog {...confirmProps} />
    </div>
  )
}
