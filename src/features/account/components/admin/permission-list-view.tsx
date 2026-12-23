'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable } from '@/components/shared/data-table'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { PERMISSION } from '@/constants/permission'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useAdminPermissionGroupListQuery } from '../../account.query'
import {
  usePermissionDeleteAction,
  usePermissionGroupDeleteAction,
} from '../../hooks/use-permission-actions'
import type {
  AdminPermissionGroup,
  PermissionItem,
} from '../../permission.type'
import { getPermissionColumns } from './permission-columns'
import { PermissionFormDialog } from './permission-form-dialog'
import { getPermissionGroupColumns } from './permission-group-columns'
import { PermissionGroupFormDialog } from './permission-group-form-dialog'

export function PermissionListView() {
  const { data, isLoading, isError, refetch } =
    useAdminPermissionGroupListQuery()
  const groupDelete = usePermissionGroupDeleteAction()
  const permissionDelete = usePermissionDeleteAction()

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [groupDialog, setGroupDialog] = useState<{
    open: boolean
    group: AdminPermissionGroup | null
  }>({ open: false, group: null })
  const [permissionDialog, setPermissionDialog] = useState<{
    open: boolean
    permission: PermissionItem | null
  }>({ open: false, permission: null })

  const groups = data?.data ?? []
  const selected = groups.find((group) => group.id === selectedId) ?? groups[0]

  const groupColumns = getPermissionGroupColumns({
    onEdit: (group) => setGroupDialog({ open: true, group }),
    onDelete: groupDelete.request,
  })
  const permissionColumns = getPermissionColumns({
    onEdit: (permission) => setPermissionDialog({ open: true, permission }),
    onDelete: permissionDelete.request,
  })

  return (
    <div className='min-w-0 space-y-6'>
      <PageHeader
        title='Quyền hạn'
        description='Quyền "Đang dùng" được API kiểm tra nên không đổi mã hay xóa được. Quyền "Chưa dùng" chỉ có tác dụng ẩn hiện trên giao diện. Nhóm Admin tự nhận mọi quyền mới.'
        actions={
          <HasPermission permission={PERMISSION.PERMISSION_GROUP.CREATE}>
            <Button onClick={() => setGroupDialog({ open: true, group: null })}>
              <Plus className='size-4' />
              Thêm nhóm quyền
            </Button>
          </HasPermission>
        }
      />

      {isError ? (
        <div className='bg-card border-border flex flex-col items-center rounded-xl border p-8 text-center'>
          <p className='text-destructive mb-3 text-sm font-medium'>
            Không tải được danh sách quyền
          </p>
          <Button onClick={() => refetch()} variant='outline' size='sm'>
            Thử lại
          </Button>
        </div>
      ) : (
        <div className='grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]'>
          <DataTable
            columns={groupColumns}
            data={groups}
            isLoading={isLoading}
            skeletonRows={4}
            emptyTitle='Chưa có nhóm quyền nào'
            getRowId={(group) => group.id}
            onRowClick={(group) => setSelectedId(group.id)}
            isRowSelected={(group) => group.id === selected?.id}
          />

          <div className='min-w-0 space-y-3'>
            <div className='flex items-center justify-between gap-3'>
              <h2 className='truncate text-sm font-medium'>
                {selected ? `Quyền của "${selected.name}"` : 'Quyền'}
              </h2>
              {selected && (
                <HasPermission permission={PERMISSION.PERMISSION.CREATE}>
                  <Button
                    size='sm'
                    variant='outline'
                    onClick={() =>
                      setPermissionDialog({ open: true, permission: null })
                    }
                  >
                    <Plus className='size-4' />
                    Thêm quyền
                  </Button>
                </HasPermission>
              )}
            </div>
            <DataTable
              columns={permissionColumns}
              data={selected?.permissions ?? []}
              isLoading={isLoading}
              skeletonRows={4}
              emptyTitle='Nhóm này chưa có quyền nào'
              getRowId={(permission) => permission.id}
            />
          </div>
        </div>
      )}

      <PermissionGroupFormDialog
        open={groupDialog.open}
        onOpenChange={(open) => setGroupDialog((state) => ({ ...state, open }))}
        group={groupDialog.group}
      />
      <PermissionFormDialog
        open={permissionDialog.open}
        onOpenChange={(open) =>
          setPermissionDialog((state) => ({ ...state, open }))
        }
        permission={permissionDialog.permission}
        permissionGroupId={selected?.id ?? ''}
        groupOptions={groups.map((group) => ({
          label: group.name,
          value: group.id,
        }))}
      />

      <ConfirmDialog {...groupDelete.confirmProps} />
      <ConfirmDialog {...permissionDelete.confirmProps} />
    </div>
  )
}
