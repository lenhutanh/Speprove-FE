'use client'

import { Form, FormInput } from '@/components/form'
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
  useCreatePermissionGroupMutation,
  useUpdatePermissionGroupMutation,
} from '../../account.query'
import {
  permissionGroupSchema,
  type PermissionGroupFormValues,
} from '../../permission.schema'
import type { AdminPermissionGroup } from '../../permission.type'

interface PermissionGroupFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  group?: AdminPermissionGroup | null
}

export function PermissionGroupFormDialog({
  open,
  onOpenChange,
  group,
}: PermissionGroupFormDialogProps) {
  const createMutation = useCreatePermissionGroupMutation()
  const updateMutation = useUpdatePermissionGroupMutation()
  const form = useForm<PermissionGroupFormValues>({
    resolver: zodResolver(permissionGroupSchema),
    values: { name: group?.name ?? '' },
  })

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  const handleOpenChange = (nextOpen: boolean) => {
    if (isSubmitting) return
    if (!nextOpen) form.reset()
    onOpenChange(nextOpen)
  }

  const onSubmit = async (body: PermissionGroupFormValues) => {
    const res = group
      ? await updateMutation.mutateAsync({ id: group.id, body })
      : await createMutation.mutateAsync(body)
    toast.success(res.message || 'Lưu nhóm quyền thành công')
    onOpenChange(false)
    form.reset()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>
            {group ? 'Đổi tên nhóm quyền' : 'Thêm nhóm quyền'}
          </DialogTitle>
        </DialogHeader>

        <Form form={form} onSubmit={onSubmit} className='space-y-4'>
          <FormInput
            control={form.control}
            name='name'
            label='Tên nhóm quyền'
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
                isSubmitting || (Boolean(group) && !form.formState.isDirty)
              }
            >
              {isSubmitting && <Loader2 className='size-4 animate-spin' />}
              {group ? 'Lưu thay đổi' : 'Thêm nhóm quyền'}
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
