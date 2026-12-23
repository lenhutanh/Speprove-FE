'use client'

import type { DataTableColumn } from '@/components/shared/data-table'
import { RowActions, type RowActionItem } from '@/components/shared/row-actions'
import { Badge } from '@/components/ui/badge'
import { PERMISSION } from '@/constants/permission'
import { Pencil, Trash2 } from 'lucide-react'
import type { PermissionItem } from '../../permission.type'

interface PermissionColumnsParams {
  onEdit: (permission: PermissionItem) => void
  onDelete: (permission: PermissionItem) => void
}

const getActionItems = (
  permission: PermissionItem,
  { onEdit, onDelete }: PermissionColumnsParams,
): RowActionItem[] => [
  {
    label: 'Chỉnh sửa',
    icon: Pencil,
    permission: PERMISSION.PERMISSION.UPDATE,
    onClick: () => onEdit(permission),
  },
  {
    label: permission.inUse ? 'Xóa quyền (đang dùng)' : 'Xóa quyền',
    icon: Trash2,
    permission: PERMISSION.PERMISSION.DELETE,
    variant: 'destructive',
    disabled: permission.inUse,
    onClick: () => onDelete(permission),
  },
]

export const getPermissionColumns = (
  params: PermissionColumnsParams,
): DataTableColumn<PermissionItem>[] => [
  {
    id: 'code',
    header: 'Mã',
    cell: (permission) => (
      <code className='font-mono text-xs'>{permission.code}</code>
    ),
  },
  {
    id: 'name',
    header: 'Tên',
    cell: (permission) => (
      <span className='font-medium'>{permission.name}</span>
    ),
  },
  {
    id: 'description',
    header: 'Mô tả',
    cellClassName: 'text-muted-foreground',
    cell: (permission) => permission.description,
  },
  {
    id: 'status',
    header: 'Trạng thái',
    cell: (permission) => (
      <Badge variant={permission.inUse ? 'secondary' : 'outline'}>
        {permission.inUse ? 'Đang dùng' : 'Chưa dùng'}
      </Badge>
    ),
  },
  {
    id: 'actions',
    header: '',
    headerClassName: 'w-12',
    cell: (permission) => (
      <RowActions
        items={getActionItems(permission, params)}
        ariaLabel={`Thao tác với quyền ${permission.code}`}
      />
    ),
  },
]
