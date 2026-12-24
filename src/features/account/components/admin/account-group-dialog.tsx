'use client'

import { Form, FormSelect } from '@/components/form'
import {
  FormDialog,
  FormNote,
  FormSubmit,
} from '@/components/shared/form-dialog'
import { ErrorCodes, getGroupLabel } from '@/constants'
import { describeFailure } from '@/utils/failure-text.util'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useSetAccountGroupMutation } from '../../account.query'
import type { AdminAccount, SetAccountGroupPayload } from '../../account.type'
import type { AdminGroup } from '../../group.type'
import { useCanHold } from '../../hooks/use-can-hold'

interface AccountGroupDialogProps {
  account: AdminAccount | null
  groups: AdminGroup[]
  onClose: () => void
}

export function AccountGroupDialog({
  account,
  groups,
  onClose,
}: AccountGroupDialogProps) {
  return (
    <FormDialog
      open={Boolean(account)}
      onOpenChange={onClose}
      title={`Đổi nhóm của ${account?.fullName ?? ''}`}
    >
      {account && (
        <GroupForm account={account} groups={groups} onClose={onClose} />
      )}
    </FormDialog>
  )
}

interface GroupFormProps extends AccountGroupDialogProps {
  account: AdminAccount
}

function GroupForm({ account, groups, onClose }: GroupFormProps) {
  const { canHold } = useCanHold()
  const mutation = useSetAccountGroupMutation()
  const form = useForm<SetAccountGroupPayload>({
    defaultValues: { groupId: account.group?.id ?? '' },
  })
  const { isDirty, isSubmitting } = form.formState

  const move = async (body: SetAccountGroupPayload) => {
    await mutation.mutateAsync({ id: account.id, body })
    const group = groups.find(({ id }) => id === body.groupId)
    toast.success(
      `Đã chuyển ${account.fullName} sang nhóm ${getGroupLabel(group?.name ?? '')}`,
    )
    onClose()
  }

  return (
    <Form
      form={form}
      onSubmit={move}
      size='touch'
      describeError={(error) =>
        describeFailure(error, 'Chưa đổi được nhóm. Bạn thử lại nhé.', {
          [ErrorCodes.FORBIDDEN]:
            'Nhóm này có quyền mà bạn chưa có, nên bạn không chuyển ai vào được.',
        })
      }
    >
      <FormSelect
        control={form.control}
        name='groupId'
        label='Nhóm mới'
        placeholder='Chọn nhóm'
        options={groups.map(({ id, name, permissions }) => ({
          value: id,
          label: getGroupLabel(name),
          disabled: !canHold(permissions),
        }))}
      />
      <FormNote>
        {account.fullName} sẽ bị đăng xuất và nhận quyền của nhóm mới ở lần đăng
        nhập kế tiếp.
      </FormNote>
      <FormSubmit isLoading={isSubmitting} disabled={!isDirty}>
        Đổi nhóm
      </FormSubmit>
    </Form>
  )
}
