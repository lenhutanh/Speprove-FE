'use client'

import { Form, FormInput } from '@/components/form'
import { FormDialog, FormSubmit } from '@/components/shared/form-dialog'
import { useRouter } from '@/i18n/navigation'
import route from '@/routes'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useCreateGroupMutation } from '../../account.query'
import { GROUP_LIMITS } from '../../group.constants'
import { groupInfoSchema, type GroupInfoValues } from '../../group.schema'
import { describeGroupFailure } from '../../group.util'

interface GroupCreateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function GroupCreateDialog({
  open,
  onOpenChange,
}: GroupCreateDialogProps) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title='Tạo nhóm'>
      <GroupInfoForm />
    </FormDialog>
  )
}

/** Creates an empty group, then opens it to choose its permissions. */
function GroupInfoForm() {
  const router = useRouter()
  const mutation = useCreateGroupMutation()
  const form = useForm<GroupInfoValues>({
    resolver: zodResolver(groupInfoSchema),
    defaultValues: { name: '', description: '' },
  })

  const create = async (values: GroupInfoValues) => {
    const { data } = await mutation.mutateAsync({
      ...values,
      permissionIds: [],
    })
    toast.success(`Đã tạo nhóm ${values.name}. Giờ chọn quyền cho nhóm.`)
    router.push(`${route.adminGroups}/${data.id}`)
  }

  return (
    <Form
      form={form}
      onSubmit={create}
      size='touch'
      describeError={(error) =>
        describeGroupFailure(error, 'Chưa tạo được nhóm. Bạn thử lại nhé.')
      }
    >
      <FormInput
        control={form.control}
        name='name'
        label='Tên nhóm'
        placeholder='Ví dụ: Cộng tác viên'
        maxLength={GROUP_LIMITS.NAME_MAX}
      />
      <FormInput
        control={form.control}
        name='description'
        label='Dùng cho'
        placeholder='Nhóm này làm việc gì'
        maxLength={GROUP_LIMITS.DESCRIPTION_MAX}
      />
      <FormSubmit isLoading={form.formState.isSubmitting}>
        Tạo rồi chọn quyền
      </FormSubmit>
    </Form>
  )
}
