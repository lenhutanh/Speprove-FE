import { Form, FormPasswordInput } from '@/components/form'
import { Button } from '@/components/ui/button'
import { useChangePasswordMutation, useLogoutMutation } from '@/queries'
import { useAppLoadingStore } from '@/store'
import { ChangePasswordType } from '@/types'
import { changePasswordSchema } from '@/validations'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

const defaultValues: ChangePasswordType = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
}

export default function ChangePasswordTab() {
  const common = useTranslations('common')
  const changePasswordMutation = useChangePasswordMutation()
  const { withLoading } = useAppLoadingStore()
  const { mutate } = useLogoutMutation()

  const form = useForm<ChangePasswordType>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues,
  })

  const onSubmit = async (values: ChangePasswordType) => {
    await withLoading(
      changePasswordMutation.mutateAsync(values, {
        onSuccess: (res) => {
          if (res.success) {
            toast.success(res.message)
            form.reset(defaultValues)
            mutate()
          } else {
            toast.error(res.message)
          }
        },
      }),
    )
  }

  return (
    <div className='mx-auto w-full max-w-md'>
      <Form form={form} onSubmit={onSubmit}>
        <FormPasswordInput
          control={form.control}
          label={common('current_password')}
          name='currentPassword'
          placeholder={common('password_placeholder')}
          required
        />
        <FormPasswordInput
          control={form.control}
          label={common('new_password')}
          name='newPassword'
          placeholder={common('password_placeholder')}
          required
        />
        <FormPasswordInput
          control={form.control}
          label={common('confirm_password')}
          name='confirmPassword'
          placeholder={common('password_placeholder')}
          required
        />
        <Button type='submit' className='w-full' size='lg'>
          {common('save')}
        </Button>
      </Form>
    </div>
  )
}
