'use client'

import type { DataTableColumn } from '@/components/shared/data-table'
import { RowActions, type RowActionItem } from '@/components/shared/row-actions'
import { PERMISSION } from '@/constants/permission'
import { Pencil, Trash2 } from 'lucide-react'
import type { AdminPermissionGroup } from '../../permission.type'

interface PermissionGroupColumnsParams {
  onEdit: (group: AdminPermissionGroup) => void
  onDelete: (group: AdminPermissionGroup) => void
}

const getActionItems = (
  group: AdminPermissionGroup,
  { onEdit, onDelete }: PermissionGroupColumnsParams,
): RowActionItem[] => [
  {
    label: 'Đổi tên',
    icon: Pencil,
    permission: PERMISSION.PERMISSION_GROUP.UPDATE,
    onClick: () => onEdit(group),
  },
  {
    label:
      group.permissions.length > 0
        ? `Xóa nhóm (còn ${group.permissions.length} quyền)`
        : 'Xóa nhóm',
    icon: Trash2,
    permission: PERMISSION.PERMISSION_GROUP.DELETE,
    variant: 'destructive',
    disabled: group.permissions.length > 0,
    onClick: () => onDelete(group),
  },
]

export const getPermissionGroupColumns = (
  params: PermissionGroupColumnsParams,
): DataTableColumn<AdminPermissionGroup>[] => [
  {
    id: 'name',
    header: 'Nhóm quyền',
    cell: (group) => <span className='font-medium'>{group.name}</span>,
  },
  {
    id: 'count',
    header: 'Quyền',
    headerClassName: 'text-right',
    cellClassName: 'text-right tabular-nums',
    cell: (group) => group.permissions.length,
  },
  {
    id: 'actions',
    header: '',
    headerClassName: 'w-12',
    cell: (group) => (
      <RowActions
        items={getActionItems(group, params)}
        ariaLabel={`Thao tác với nhóm quyền ${group.name}`}
      />
    ),
  },
]
