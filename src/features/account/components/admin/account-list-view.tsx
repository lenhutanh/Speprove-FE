'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { Credit } from '@/components/shared/credit'
import { DataTable, type DataTableColumn } from '@/components/shared/data-table'
import { FilterBar, FilterSelect } from '@/components/shared/filter-bar'
import { PageHeader } from '@/components/shared/page-header'
import { RowActions } from '@/components/shared/row-actions'
import { StatusBadge } from '@/components/shared/status-badge'
import { UserAvatar } from '@/components/shared/user-avatar'
import { ADMIN_GROUP_NAME, getGroupLabel } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { useAuth, usePermission } from '@/hooks'
import { formatDate } from '@/utils'
import { Lock, LockOpen, UserRound, Users } from 'lucide-react'
import { useState } from 'react'
import { ACCOUNT_STATUS, ACCOUNT_STATUS_OPTIONS } from '../../account.constants'
import {
  useAdminAccountListQuery,
  useAdminGroupListQuery,
} from '../../account.query'
import type { AdminAccount } from '../../account.type'
import { useAccountStatusAction } from '../../hooks/use-account-actions'
import {
  ACCOUNT_FILTER_KEYS,
  useAccountFilters,
} from '../../hooks/use-account-filters'
import { useCanHold } from '../../hooks/use-can-hold'
import { AccountGroupDialog } from './account-group-dialog'
import { AccountIdentity } from './account-identity'

export function AccountListView() {
  const { user } = useAuth()
  const { can } = usePermission()
  const { isSuperAdmin } = useCanHold()
  const canListGroups = can(PERMISSION.GROUP.LIST)
  const { data, isLoading, isError, refetch } =
    useAdminAccountListQuery(useAccountFilters())
  const groups = useAdminGroupListQuery(canListGroups).data?.data ?? []
  const { request, confirmProps } = useAccountStatusAction()
  const [moving, setMoving] = useState<AdminAccount | null>(null)

  /** Nobody changes their own account here, and only a super admin an admin. */
  const isProtected = (account: AdminAccount) =>
    account.isSuperAdmin ||
    account.id === user?.id ||
    (!isSuperAdmin && account.group?.name === ADMIN_GROUP_NAME)

  const columns: DataTableColumn<AdminAccount>[] = [
    {
      id: 'account',
      header: 'Tài khoản',
      cell: (account) => (
        <div className='flex min-w-0 items-center gap-3'>
          <UserAvatar name={account.fullName} src={account.avatarUrl} />
          <AccountIdentity account={account} />
        </div>
      ),
    },
    {
      id: 'group',
      header: 'Nhóm',
      wideOnly: true,
      cell: ({ group }) =>
        group ? (
          getGroupLabel(group.name)
        ) : (
          <span className='text-muted-foreground'>Chưa có nhóm</span>
        ),
    },
    {
      id: 'balance',
      header: 'Credit',
      wideOnly: true,
      cell: ({ balance }) => <Credit amount={balance} />,
    },
    {
      id: 'createdAt',
      header: 'Ngày tạo',
      wideOnly: true,
      cell: ({ createdAt }) => formatDate(createdAt),
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: ({ status }) => <StatusBadge status={status} />,
    },
    {
      id: 'actions',
      header: <span className='sr-only'>Thao tác</span>,
      cell: (account) => {
        const isLocked = account.status === ACCOUNT_STATUS.LOCKED
        return (
          <RowActions
            ariaLabel={`Tùy chọn của ${account.fullName}`}
            items={[
              {
                label: 'Đổi nhóm',
                icon: Users,
                permission: [
                  PERMISSION.ACCOUNT.ASSIGN_GROUP,
                  PERMISSION.GROUP.LIST,
                ],
                hidden: isProtected(account),
                onClick: () => setMoving(account),
              },
              {
                label: isLocked ? 'Mở khóa' : 'Khóa tài khoản',
                icon: isLocked ? LockOpen : Lock,
                permission: PERMISSION.ACCOUNT.UPDATE_STATUS,
                hidden: isProtected(account),
                onClick: () => request(account),
              },
            ]}
          />
        )
      },
    },
  ]

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title='Tài khoản'
        description='Khóa, mở khóa và đổi nhóm quyền.'
      />

      <FilterBar searchPlaceholder='Tìm theo tên hoặc email'>
        {canListGroups && (
          <FilterSelect
            param='groupId'
            label='Nhóm'
            allLabel='Mọi nhóm'
            options={groups.map(({ id, name }) => ({
              value: id,
              label: getGroupLabel(name),
            }))}
          />
        )}
        <FilterSelect
          param='status'
          label='Trạng thái'
          allLabel='Mọi trạng thái'
          options={ACCOUNT_STATUS_OPTIONS}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        meta={data?.meta}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        noun='tài khoản'
        filterKeys={ACCOUNT_FILTER_KEYS}
        emptyIcon={<UserRound />}
      />

      <AccountGroupDialog
        key={moving?.id}
        account={moving}
        groups={groups}
        onClose={() => setMoving(null)}
      />
      <ConfirmDialog {...confirmProps} />
    </div>
  )
}
