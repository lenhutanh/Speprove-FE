'use client'

import { Form, FormInput, FormSelect } from '@/components/form'
import {
  FormDialog,
  FormNote,
  FormSubmit,
} from '@/components/shared/form-dialog'
import { ErrorCodes } from '@/constants'
import { describeFailure } from '@/utils/failure-text.util'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  useCreatePermissionMutation,
  useUpdatePermissionMutation,
} from '../../account.query'
import { PERMISSION_LIMITS } from '../../permission.constants'
import {
  permissionSchema,
  type PermissionFormValues,
} from '../../permission.schema'
import type {
  AdminPermissionGroup,
  PermissionItem,
} from '../../permission.type'

type EditedPermission = PermissionItem & {
  section: Pick<AdminPermissionGroup, 'id'>
}

interface PermissionFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The permission to edit; left out to add one */
  permission?: EditedPermission | null
  sections: AdminPermissionGroup[]
}

export function PermissionFormDialog({
  open,
  onOpenChange,
  permission,
  sections,
}: PermissionFormDialogProps) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={permission ? 'Sửa quyền' : 'Thêm quyền'}
    >
      <PermissionForm
        permission={permission}
        sections={sections}
        onSaved={() => onOpenChange(false)}
      />
    </FormDialog>
  )
}

interface PermissionFormProps extends Pick<
  PermissionFormDialogProps,
  'permission' | 'sections'
> {
  onSaved: () => void
}

function PermissionForm({
  permission,
  sections,
  onSaved,
}: PermissionFormProps) {
  const createMutation = useCreatePermissionMutation()
  const updateMutation = useUpdatePermissionMutation()
  const form = useForm<PermissionFormValues>({
    resolver: zodResolver(permissionSchema),
    defaultValues: {
      permissionGroupId: permission?.section.id ?? '',
      name: permission?.name ?? '',
      code: permission?.code ?? '',
      description: permission?.description ?? '',
    },
  })
  const { isDirty, isSubmitting } = form.formState

  const save = async ({ code, ...rest }: PermissionFormValues) => {
    if (permission) {
      await updateMutation.mutateAsync({
        id: permission.id,
        body: permission.inUse ? rest : { code, ...rest },
      })
      toast.success('Đã lưu quyền')
    } else {
      await createMutation.mutateAsync({ code, ...rest })
      toast.success(`Đã thêm quyền ${code}`)
    }
    onSaved()
  }

  return (
    <Form
      form={form}
      onSubmit={save}
      size='touch'
      describeError={(error) =>
        describeFailure(error, 'Chưa lưu được quyền. Bạn thử lại nhé.', {
          [ErrorCodes.DUPLICATE_ENTRY]:
            'Đã có quyền khác dùng tên hoặc mã này.',
          [ErrorCodes.CONFLICT]:
            'Hệ thống đang dùng mã này nên không đổi được.',
          [ErrorCodes.FORBIDDEN]:
            'Chỉ quản trị viên cấp cao nhất đổi được sang mã mà hệ thống đang dùng.',
        })
      }
    >
      <FormSelect
        control={form.control}
        name='permissionGroupId'
        label='Thuộc mục'
        placeholder='Chọn mục'
        options={sections.map(({ id, name }) => ({ value: id, label: name }))}
      />
      <FormInput
        control={form.control}
        name='name'
        label='Tên quyền'
        placeholder='Ví dụ: Xuất danh sách tài khoản'
        maxLength={PERMISSION_LIMITS.NAME_MAX}
      />
      {!permission?.inUse && (
        <FormInput
          control={form.control}
          name='code'
          label='Mã quyền'
          placeholder='ACCOUNT:EXPORT'
          maxLength={PERMISSION_LIMITS.CODE_MAX}
        />
      )}
      <FormInput
        control={form.control}
        name='description'
        label='Mô tả'
        maxLength={PERMISSION_LIMITS.DESCRIPTION_MAX}
      />
      <FormNote>
        {permission?.inUse
          ? `Mã ${permission.code} đang dùng nên không đổi được.`
          : 'Mã viết hoa, dạng TÀI_NGUYÊN:HÀNH_ĐỘNG. Quyền mới chỉ có tác dụng khi hệ thống có dùng mã này.'}
      </FormNote>
      <FormSubmit
        isLoading={isSubmitting}
        disabled={Boolean(permission) && !isDirty}
      >
        {permission ? 'Lưu thay đổi' : 'Thêm quyền'}
      </FormSubmit>
    </Form>
  )
}
