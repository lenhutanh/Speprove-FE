'use client'

import { Form, FormInput } from '@/components/form'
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
import { THEME_LIMITS } from '../../question-bank.constants'
import {
  useCreateThemeMutation,
  useUpdateThemeMutation,
} from '../../question-bank.query'
import { themeSchema, type ThemeFormValues } from '../../question-bank.schema'
import type { ThemeType } from '../../question-bank.type'

interface ThemeFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  theme?: ThemeType | null
}

export function ThemeFormDialog({
  open,
  onOpenChange,
  theme,
}: ThemeFormDialogProps) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={theme ? 'Đổi tên chủ đề lớn' : 'Thêm chủ đề lớn'}
    >
      <ThemeForm theme={theme} onClose={() => onOpenChange(false)} />
    </FormDialog>
  )
}

interface ThemeFormProps {
  theme?: ThemeType | null
  onClose: () => void
}

function ThemeForm({ theme, onClose }: ThemeFormProps) {
  const createMutation = useCreateThemeMutation()
  const updateMutation = useUpdateThemeMutation()

  const form = useForm<ThemeFormValues>({
    resolver: zodResolver(themeSchema),
    defaultValues: { name: theme?.name ?? '' },
  })
  const { isDirty, isSubmitting } = form.formState

  const save = async (body: ThemeFormValues) => {
    if (theme) {
      await updateMutation.mutateAsync({ id: theme.id, body })
      toast.success('Đã lưu tên mới')
    } else {
      await createMutation.mutateAsync(body)
      toast.success(`Đã thêm ${body.name} vào cuối danh sách`)
    }
    onClose()
  }

  return (
    <Form
      form={form}
      onSubmit={save}
      size='touch'
      describeError={(error) =>
        describeFailure(error, 'Chưa lưu được chủ đề lớn. Bạn thử lại nhé.', {
          [ErrorCodes.DUPLICATE_ENTRY]:
            'Đã có chủ đề lớn tên này hoặc trùng mã. Bạn chọn tên khác nhé.',
        })
      }
    >
      <FormInput
        control={form.control}
        name='name'
        label='Tên chủ đề lớn'
        placeholder='Ví dụ: Du lịch'
        maxLength={THEME_LIMITS.NAME_MAX}
      />
      <FormNote>
        {theme
          ? `Mã dùng khi nhập JSON vẫn là ${theme.slug}.`
          : 'Người học thấy tên này trong lộ trình.'}
      </FormNote>
      <FormSubmit
        isLoading={isSubmitting}
        disabled={Boolean(theme) && !isDirty}
      >
        {theme ? 'Lưu thay đổi' : 'Thêm chủ đề lớn'}
      </FormSubmit>
    </Form>
  )
}
