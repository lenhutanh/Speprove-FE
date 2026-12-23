'use client'

import { Form, FormInput, FormTextarea } from '@/components/form'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  useAdminPermissionListQuery,
  useCreateGroupMutation,
  useUpdateGroupMutation,
} from '../../account.query'
import { ADMIN_GROUP_NAME } from '../../group.constants'
import { groupSchema, type GroupFormValues } from '../../group.schema'
import type { AdminGroup } from '../../group.type'
import { useCanHold } from '../../hooks/use-can-hold'
import { PermissionPicker } from './permission-picker'

interface GroupFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  group?: AdminGroup | null
}

const CREATE_VALUES: GroupFormValues = {
  name: '',
  description: '',
  permissionIds: [],
}

export function GroupFormDialog({
  open,
  onOpenChange,
  group,
}: GroupFormDialogProps) {
  const isEdit = Boolean(group)
  const { canHold } = useCanHold()
  const isAdminGroup = group?.name === ADMIN_GROUP_NAME
  const createMutation = useCreateGroupMutation()
  const updateMutation = useUpdateGroupMutation()
  const permissionsQuery = useAdminPermissionListQuery(open)
  const permissions = permissionsQuery.data?.data ?? []

  const form = useForm<GroupFormValues>({
    resolver: zodResolver(groupSchema),
    values: group
      ? {
          name: group.name,
          description: group.description ?? '',
          permissionIds: group.permissionIds,
        }
      : CREATE_VALUES,
  })

  const { isDirty } = form.formState
  const isSubmitting = createMutation.isPending || updateMutation.isPending

  const handleOpenChange = (nextOpen: boolean) => {
    if (isSubmitting) return
    if (!nextOpen) form.reset()
    onOpenChange(nextOpen)
  }

  const onSubmit = async ({ name, ...rest }: GroupFormValues) => {
    if (group) {
      const body = group.isSystem ? rest : { name, ...rest }
      const res = await updateMutation.mutateAsync({ id: group.id, body })
      toast.success(res.message || 'Cập nhật nhóm thành công')
    } else {
      const res = await createMutation.mutateAsync({ name, ...rest })
      toast.success(res.message || 'Thêm nhóm thành công')
    }
    onOpenChange(false)
    form.reset()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='flex max-h-[90vh] flex-col sm:max-w-3xl'>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Chỉnh sửa nhóm' : 'Thêm nhóm'}</DialogTitle>
          <DialogDescription>
            Thành viên nhận quyền mới ở lần đăng nhập hoặc làm mới token kế
            tiếp.
          </DialogDescription>
        </DialogHeader>

        <Form
          form={form}
          onSubmit={onSubmit}
          className='flex min-h-0 flex-1 flex-col gap-4'
        >
          <div className='-mx-1 min-h-0 flex-1 space-y-4 overflow-y-auto px-1'>
            <FormInput
              control={form.control}
              name='name'
              label='Tên nhóm'
              disabled={group?.isSystem}
              description={
                group?.isSystem ? 'Nhóm hệ thống không đổi tên được' : undefined
              }
              required
            />
            <FormTextarea
              control={form.control}
              name='description'
              label='Mô tả'
            />

            <div className='space-y-2'>
              <p className='text-sm font-medium'>Quyền</p>
              {isAdminGroup && (
                <p className='text-muted-foreground text-sm'>
                  Nhóm Admin luôn có đủ quyền, không chỉnh được.
                </p>
              )}
              {permissionsQuery.isLoading ? (
                <p className='text-muted-foreground text-sm'>
                  Đang tải danh sách quyền...
                </p>
              ) : permissionsQuery.isError ? (
                <div className='flex items-center gap-3'>
                  <p className='text-destructive text-sm'>
                    Không tải được danh sách quyền
                  </p>
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    onClick={() => permissionsQuery.refetch()}
                  >
                    Thử lại
                  </Button>
                </div>
              ) : permissions.length === 0 ? (
                <p className='text-muted-foreground text-sm'>
                  Chưa có quyền nào.
                </p>
              ) : (
                <Controller
                  control={form.control}
                  name='permissionIds'
                  render={({ field }) => (
                    <PermissionPicker
                      permissions={permissions}
                      disabled={isAdminGroup}
                      canGrant={(permission) => canHold([permission.code])}
                      value={field.value}
                      onChange={(next) =>
                        form.setValue('permissionIds', next, {
                          shouldDirty: true,
                        })
                      }
                    />
                  )}
                />
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => handleOpenChange(false)}
              disabled={isSubmitting}
            >
              Huỷ
            </Button>
            <Button
              type='submit'
              disabled={isSubmitting || (isEdit && !isDirty)}
            >
              {isSubmitting && <Loader2 className='size-4 animate-spin' />}
              {isEdit ? 'Lưu thay đổi' : 'Thêm nhóm'}
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
