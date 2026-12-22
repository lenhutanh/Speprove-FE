'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable } from '@/components/shared/data-table'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { PERMISSION } from '@/constants/permission'
import { useAuth, usePermission } from '@/hooks'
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
        <div className='bg-card border-border flex flex-col items-center rounded-xl border p-8 text-center'>
          <p className='text-destructive mb-3 text-sm font-medium'>
            Không tải được danh sách tài khoản
          </p>
          <Button onClick={() => refetch()} variant='outline' size='sm'>
            Thử lại
          </Button>
        </div>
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
