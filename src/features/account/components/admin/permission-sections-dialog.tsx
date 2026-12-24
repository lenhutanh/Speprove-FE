'use client'

import { Form, FormInput } from '@/components/form'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import {
  FormDialog,
  FormNote,
  FormSubmit,
} from '@/components/shared/form-dialog'
import { HasPermission } from '@/components/shared/has-permission'
import { Button } from '@/components/ui/button'
import { ErrorCodes } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { describeFailure } from '@/utils/failure-text.util'
import { zodResolver } from '@hookform/resolvers/zod'
import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  useCreatePermissionGroupMutation,
  useUpdatePermissionGroupMutation,
} from '../../account.query'
import { useSectionDeleteAction } from '../../hooks/use-permission-actions'
import { PERMISSION_LIMITS } from '../../permission.constants'
import {
  permissionGroupSchema,
  type PermissionGroupFormValues,
} from '../../permission.schema'
import type { AdminPermissionGroup } from '../../permission.type'

interface PermissionSectionsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  sections: AdminPermissionGroup[]
}

export function PermissionSectionsDialog({
  open,
  onOpenChange,
  sections,
}: PermissionSectionsDialogProps) {
  const { request, confirmProps } = useSectionDeleteAction()

  return (
    <>
      <FormDialog open={open} onOpenChange={onOpenChange} title='Các mục quyền'>
        <ul className='divide-y border-y'>
          {sections.map((section) => (
            <SectionRow
              key={section.id}
              section={section}
              onDelete={() => request(section)}
            />
          ))}
        </ul>
        <HasPermission permission={PERMISSION.PERMISSION_GROUP.CREATE}>
          <NewSectionForm />
        </HasPermission>
      </FormDialog>
      <ConfirmDialog {...confirmProps} />
    </>
  )
}

interface SectionRowProps {
  section: AdminPermissionGroup
  onDelete: () => void
}

function SectionRow({ section, onDelete }: SectionRowProps) {
  const [isRenaming, setIsRenaming] = useState(false)
  const { name, permissions } = section

  if (isRenaming) {
    return (
      <li className='py-3'>
        <RenameForm section={section} onClose={() => setIsRenaming(false)} />
      </li>
    )
  }

  return (
    <li className='flex items-center justify-between gap-3 py-1.5'>
      <div className='min-w-0'>
        <p className='wrap-anywhere'>{name}</p>
        <p className='text-muted-foreground text-sm'>
          {permissions.length > 0
            ? `${permissions.length} quyền`
            : 'Chưa có quyền nào'}
        </p>
      </div>
      <div className='flex shrink-0'>
        <HasPermission permission={PERMISSION.PERMISSION_GROUP.UPDATE}>
          <Button
            variant='ghost'
            size='icon-touch'
            aria-label={`Đổi tên mục ${name}`}
            onClick={() => setIsRenaming(true)}
          >
            <Pencil />
          </Button>
        </HasPermission>
        {permissions.length === 0 && (
          <HasPermission permission={PERMISSION.PERMISSION_GROUP.DELETE}>
            <Button
              variant='ghost'
              size='icon-touch'
              aria-label={`Xóa mục ${name}`}
              onClick={onDelete}
            >
              <Trash2 />
            </Button>
          </HasPermission>
        )}
      </div>
    </li>
  )
}

const useSectionForm = (name = '') =>
  useForm<PermissionGroupFormValues>({
    resolver: zodResolver(permissionGroupSchema),
    defaultValues: { name },
  })

const describeSectionFailure = (error: unknown) =>
  describeFailure(error, 'Chưa lưu được mục này. Bạn thử lại nhé.', {
    [ErrorCodes.DUPLICATE_ENTRY]: 'Đã có mục tên này rồi.',
  })

function NewSectionForm() {
  const mutation = useCreatePermissionGroupMutation()
  const form = useSectionForm()

  const add = async (values: PermissionGroupFormValues) => {
    await mutation.mutateAsync(values)
    toast.success(`Đã thêm mục ${values.name}`)
    form.reset()
  }

  return (
    <Form
      form={form}
      onSubmit={add}
      size='touch'
      describeError={describeSectionFailure}
    >
      <FormInput
        control={form.control}
        name='name'
        id='new-section-name'
        label='Thêm mục mới'
        placeholder='Ví dụ: Hỗ trợ'
        maxLength={PERMISSION_LIMITS.GROUP_NAME_MAX}
      />
      <FormNote>Mục còn quyền thì chưa xóa được.</FormNote>
      <FormSubmit isLoading={form.formState.isSubmitting}>Thêm mục</FormSubmit>
    </Form>
  )
}

interface RenameFormProps {
  section: AdminPermissionGroup
  onClose: () => void
}

function RenameForm({ section, onClose }: RenameFormProps) {
  const mutation = useUpdatePermissionGroupMutation()
  const form = useSectionForm(section.name)
  const { isDirty, isSubmitting } = form.formState

  const rename = async (body: PermissionGroupFormValues) => {
    await mutation.mutateAsync({ id: section.id, body })
    toast.success(`Đã đổi tên mục thành ${body.name}`)
    onClose()
  }

  return (
    <Form
      form={form}
      onSubmit={rename}
      size='touch'
      describeError={describeSectionFailure}
    >
      <FormInput
        control={form.control}
        name='name'
        id={`section-name-${section.id}`}
        aria-label={`Tên mới của mục ${section.name}`}
        maxLength={PERMISSION_LIMITS.GROUP_NAME_MAX}
        autoFocus
      />
      <div className='grid grid-cols-2 gap-2.5'>
        <Button type='submit' size='touch' disabled={!isDirty || isSubmitting}>
          Lưu tên
        </Button>
        <Button type='button' variant='outline' size='touch' onClick={onClose}>
          Để sau
        </Button>
      </div>
    </Form>
  )
}
