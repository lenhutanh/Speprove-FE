'use client'

import {
  Form,
  FormInput,
  FormSelect,
  FormTextarea,
  type FormSelectOption,
} from '@/components/form'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  useCreatePermissionMutation,
  useUpdatePermissionMutation,
} from '../../account.query'
import {
  permissionSchema,
  type PermissionFormValues,
} from '../../permission.schema'
import type { PermissionItem } from '../../permission.type'

interface PermissionFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  permission?: PermissionItem | null
  permissionGroupId: string
  groupOptions: FormSelectOption[]
}

export function PermissionFormDialog({
  open,
  onOpenChange,
  permission,
  permissionGroupId,
  groupOptions,
}: PermissionFormDialogProps) {
  const createMutation = useCreatePermissionMutation()
  const updateMutation = useUpdatePermissionMutation()
  const form = useForm<PermissionFormValues>({
    resolver: zodResolver(permissionSchema),
    values: {
      code: permission?.code ?? '',
      name: permission?.name ?? '',
      description: permission?.description ?? '',
      permissionGroupId,
    },
  })

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  const handleOpenChange = (nextOpen: boolean) => {
    if (isSubmitting) return
    if (!nextOpen) form.reset()
    onOpenChange(nextOpen)
  }

  const onSubmit = async ({ code, ...rest }: PermissionFormValues) => {
    const res = permission
      ? await updateMutation.mutateAsync({
          id: permission.id,
          body: permission.inUse ? rest : { code, ...rest },
        })
      : await createMutation.mutateAsync({ code, ...rest })
    toast.success(res.message || 'Lưu quyền thành công')
    onOpenChange(false)
    form.reset()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>
            {permission ? 'Chỉnh sửa quyền' : 'Thêm quyền'}
          </DialogTitle>
        </DialogHeader>

        <Form form={form} onSubmit={onSubmit} className='space-y-4'>
          <FormInput
            control={form.control}
            name='code'
            label='Mã quyền'
            placeholder='REPORT:VIEW'
            disabled={permission?.inUse}
            description={
              permission?.inUse
                ? 'API đang kiểm tra mã này nên không đổi được'
                : 'Dạng TÀI_NGUYÊN:HÀNH_ĐỘNG, viết hoa'
            }
            required
          />
          <FormInput
            control={form.control}
            name='name'
            label='Tên quyền'
            required
          />
          <FormTextarea
            control={form.control}
            name='description'
            label='Mô tả'
          />
          <FormSelect
            control={form.control}
            name='permissionGroupId'
            label='Nhóm quyền'
            options={groupOptions}
            required
          />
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
              disabled={
                isSubmitting || (Boolean(permission) && !form.formState.isDirty)
              }
            >
              {isSubmitting && <Loader2 className='size-4 animate-spin' />}
              {permission ? 'Lưu thay đổi' : 'Thêm quyền'}
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
