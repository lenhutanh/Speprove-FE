'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable } from '@/components/shared/data-table'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { PERMISSION } from '@/constants/permission'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useAdminGroupListQuery } from '../../account.query'
import type { AdminGroup } from '../../group.type'
import { useGroupDeleteAction } from '../../hooks/use-group-actions'
import { getGroupColumns } from './group-columns'
import { GroupFormDialog } from './group-form-dialog'

export function GroupListView() {
  const { data, isLoading, isError, refetch } = useAdminGroupListQuery()
  const { request, confirmProps } = useGroupDeleteAction()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AdminGroup | null>(null)

  const columns = getGroupColumns({
    onEdit: (group) => {
      setEditing(group)
      setFormOpen(true)
    },
    onDelete: request,
  })

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  return (
    <div className='min-w-0 space-y-6'>
      <PageHeader
        title='Nhóm quyền'
        description='Tạo nhóm và chọn quyền cho từng nhóm. Nhóm Admin và User là nhóm hệ thống, không đổi tên hay xóa được.'
        actions={
          <HasPermission permission={PERMISSION.GROUP.CREATE}>
            <Button onClick={openCreate}>
              <Plus className='size-4' />
              Thêm nhóm
            </Button>
          </HasPermission>
        }
      />

      {isError ? (
        <div className='bg-card border-border flex flex-col items-center rounded-xl border p-8 text-center'>
          <p className='text-destructive mb-3 text-sm font-medium'>
            Không tải được danh sách nhóm
          </p>
          <Button onClick={() => refetch()} variant='outline' size='sm'>
            Thử lại
          </Button>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={data?.data ?? []}
          isLoading={isLoading}
          skeletonRows={4}
          emptyTitle='Chưa có nhóm nào'
          getRowId={(group) => group.id}
        />
      )}

      <GroupFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        group={editing}
      />

      <ConfirmDialog {...confirmProps} />
    </div>
  )
}
