'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable, type DataTableColumn } from '@/components/shared/data-table'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { RowActions } from '@/components/shared/row-actions'
import { RowLink } from '@/components/shared/row-link'
import { ToneBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { ADMIN_GROUP_NAME, getGroupLabel } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { useRouter } from '@/i18n/navigation'
import route from '@/routes'
import { Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useAdminGroupListQuery } from '../../account.query'
import type { AdminGroup } from '../../group.type'
import { useGroupDeleteAction } from '../../hooks/use-group-actions'
import { GroupCreateDialog } from './group-create-dialog'

const describeDelete = ({ isSystem, memberCount }: AdminGroup) => {
  if (isSystem) return 'Nhóm hệ thống, không xóa được'
  return memberCount > 0 ? 'Còn thành viên, chưa xóa được' : 'Xóa nhóm'
}

export function GroupListView() {
  const router = useRouter()
  const { data, isLoading, isError, refetch } = useAdminGroupListQuery()
  const { request, confirmProps } = useGroupDeleteAction()
  const [createOpen, setCreateOpen] = useState(false)

  const columns: DataTableColumn<AdminGroup>[] = [
    {
      id: 'name',
      header: 'Nhóm',
      cell: ({ id, name, isSystem }) => (
        <div className='flex flex-wrap items-center gap-2'>
          {name === ADMIN_GROUP_NAME ? (
            getGroupLabel(name)
          ) : (
            <RowLink href={`${route.adminGroups}/${id}`}>
              {getGroupLabel(name)}
            </RowLink>
          )}
          {isSystem && <ToneBadge tone='quiet'>Hệ thống</ToneBadge>}
        </div>
      ),
    },
    {
      id: 'description',
      header: 'Dùng cho',
      wideOnly: true,
      cell: ({ name, description }) =>
        name === ADMIN_GROUP_NAME ? 'Toàn quyền, không sửa được' : description,
    },
    {
      id: 'permissions',
      header: 'Quyền',
      cell: ({ name, permissionIds }) =>
        name === ADMIN_GROUP_NAME ? 'Tất cả' : permissionIds.length,
    },
    {
      id: 'members',
      header: 'Thành viên',
      cell: ({ memberCount }) => memberCount,
    },
    {
      id: 'actions',
      header: <span className='sr-only'>Thao tác</span>,
      cell: (group) => (
        <RowActions
          ariaLabel={`Tùy chọn của nhóm ${getGroupLabel(group.name)}`}
          items={[
            {
              label: 'Sửa nhóm và quyền',
              icon: Pencil,
              permission: PERMISSION.GROUP.UPDATE,
              hidden: group.name === ADMIN_GROUP_NAME,
              onClick: () => router.push(`${route.adminGroups}/${group.id}`),
            },
            {
              label: describeDelete(group),
              icon: Trash2,
              permission: PERMISSION.GROUP.DELETE,
              variant: 'destructive',
              hidden: group.name === ADMIN_GROUP_NAME,
              disabled: group.isSystem || group.memberCount > 0,
              onClick: () => request(group),
            },
          ]}
        />
      ),
    },
  ]

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title='Nhóm quyền'
        description='Mỗi tài khoản thuộc một nhóm. Quyền được chọn trong từng nhóm.'
        actions={
          <HasPermission permission={PERMISSION.GROUP.CREATE}>
            <Button size='touch' onClick={() => setCreateOpen(true)}>
              <Plus />
              Tạo nhóm
            </Button>
          </HasPermission>
        }
      />

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        skeletonRows={4}
        noun='nhóm'
        emptyIcon={<ShieldCheck />}
      />

      <GroupCreateDialog open={createOpen} onOpenChange={setCreateOpen} />
      <ConfirmDialog {...confirmProps} />
    </div>
  )
}
