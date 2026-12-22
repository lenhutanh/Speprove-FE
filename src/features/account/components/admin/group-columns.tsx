'use client'

import type { DataTableColumn } from '@/components/shared/data-table'
import { RowActions, type RowActionItem } from '@/components/shared/row-actions'
import { Badge } from '@/components/ui/badge'
import { PERMISSION } from '@/constants/permission'
import { Pencil, Trash2 } from 'lucide-react'
import type { AdminGroup } from '../../group.type'

interface GroupColumnsParams {
  onEdit: (group: AdminGroup) => void
  onDelete: (group: AdminGroup) => void
}

const getGroupActionItems = (
  group: AdminGroup,
  { onEdit, onDelete }: GroupColumnsParams,
): RowActionItem[] => [
  {
    label: 'Chỉnh sửa',
    icon: Pencil,
    permission: PERMISSION.GROUP.UPDATE,
    onClick: () => onEdit(group),
  },
  {
    label:
      group.memberCount > 0
        ? `Xóa nhóm (còn ${group.memberCount} tài khoản)`
        : 'Xóa nhóm',
    icon: Trash2,
    permission: PERMISSION.GROUP.DELETE,
    variant: 'destructive',
    hidden: group.isSystem,
    disabled: group.memberCount > 0,
    onClick: () => onDelete(group),
  },
]

export const getGroupColumns = (
  params: GroupColumnsParams,
): DataTableColumn<AdminGroup>[] => [
  {
    id: 'index',
    header: '#',
    headerClassName: 'w-12 text-center',
    cellClassName: 'text-muted-foreground text-center',
    cell: (_, index) => index + 1,
  },
  {
    id: 'name',
    header: 'Nhóm',
    cell: (group) => <span className='font-medium'>{group.name}</span>,
  },
  {
    id: 'description',
    header: 'Mô tả',
    cellClassName: 'text-muted-foreground',
    cell: (group) => group.description,
  },
  {
    id: 'type',
    header: 'Loại',
    cell: (group) => (
      <Badge variant={group.isSystem ? 'secondary' : 'outline'}>
        {group.isSystem ? 'Hệ thống' : 'Tùy chỉnh'}
      </Badge>
    ),
  },
  {
    id: 'permissions',
    header: 'Quyền',
    headerClassName: 'text-right',
    cellClassName: 'text-right tabular-nums',
    cell: (group) => group.permissionIds.length,
  },
  {
    id: 'members',
    header: 'Thành viên',
    headerClassName: 'text-right',
    cellClassName: 'text-right tabular-nums',
    cell: (group) => group.memberCount,
  },
  {
    id: 'actions',
    header: '',
    headerClassName: 'w-12',
    cell: (group) => (
      <RowActions
        items={getGroupActionItems(group, params)}
        ariaLabel={`Thao tác với nhóm ${group.name}`}
      />
    ),
  },
]
