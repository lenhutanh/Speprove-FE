'use client'

import type { DataTableColumn } from '@/components/shared/data-table'
import { RowActions, type RowActionItem } from '@/components/shared/row-actions'
import { StatusBadge } from '@/components/shared/status-badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { PERMISSION } from '@/constants/permission'
import { ACCOUNT_STATUS } from '@/features/account/account.constants'
import { formatDate } from '@/utils'
import { Eye, Lock, LockOpen, UsersRound } from 'lucide-react'
import type { AdminAccount } from '../../account.type'
import { ADMIN_GROUP_NAME } from '../../group.constants'
import { AccountIdentity } from './account-link'

interface AccountColumnsParams {
  currentUserId?: string
  isSuperAdmin: boolean
  canListGroups: boolean
  firstIndex: number
  onView: (account: AdminAccount) => void
  onToggleStatus: (account: AdminAccount) => void
  onChangeGroup: (account: AdminAccount) => void
}

const getAccountActionItems = (
  account: AdminAccount,
  {
    currentUserId,
    isSuperAdmin,
    canListGroups,
    onView,
    onToggleStatus,
    onChangeGroup,
  }: AccountColumnsParams,
): RowActionItem[] => {
  const isProtected =
    account.isSuperAdmin ||
    account.id === currentUserId ||
    (!isSuperAdmin && account.group.name === ADMIN_GROUP_NAME)
  const isLocked = account.status === ACCOUNT_STATUS.LOCKED

  return [
    {
      label: 'Xem chi tiết',
      icon: Eye,
      permission: PERMISSION.ACCOUNT.VIEW,
      onClick: () => onView(account),
    },
    {
      label: isLocked ? 'Mở khóa' : 'Khóa tài khoản',
      icon: isLocked ? LockOpen : Lock,
      permission: PERMISSION.ACCOUNT.UPDATE_STATUS,
      hidden: isProtected,
      onClick: () => onToggleStatus(account),
    },
    {
      label: 'Đổi nhóm',
      icon: UsersRound,
      permission: PERMISSION.ACCOUNT.ASSIGN_GROUP,
      hidden: isProtected || !canListGroups,
      onClick: () => onChangeGroup(account),
    },
  ]
}

export const getAccountColumns = (
  params: AccountColumnsParams,
): DataTableColumn<AdminAccount>[] => [
  {
    id: 'index',
    header: '#',
    headerClassName: 'w-12 text-center',
    cellClassName: 'text-muted-foreground text-center',
    cell: (_, index) => params.firstIndex + index + 1,
  },
  {
    id: 'account',
    header: 'Tài khoản',
    cell: (account) => (
      <div className='flex min-w-0 items-center gap-3'>
        <Avatar>
          <AvatarImage src={account.avatarUrl || undefined} alt='' />
          <AvatarFallback>
            {account.fullName.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <AccountIdentity account={account} />
      </div>
    ),
  },
  {
    id: 'group',
    header: 'Nhóm',
    cell: (account) => account.group.name,
  },
  {
    id: 'status',
    header: 'Trạng thái',
    cell: (account) => <StatusBadge status={account.status} />,
  },
  {
    id: 'balance',
    header: 'Credit',
    cellClassName: 'tabular-nums',
    cell: (account) => account.balance.toLocaleString('vi-VN'),
  },
  {
    id: 'createdAt',
    header: 'Ngày tạo',
    headerClassName: 'hidden md:table-cell',
    cellClassName: 'text-muted-foreground hidden md:table-cell',
    cell: (account) => formatDate(account.createdAt),
  },
  {
    id: 'actions',
    header: '',
    headerClassName: 'w-12',
    cell: (account) => (
      <RowActions
        items={getAccountActionItems(account, params)}
        ariaLabel={`Thao tác với ${account.fullName}`}
      />
    ),
  },
]
