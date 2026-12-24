import { Form, FormPasswordInput } from '@/components/form'
import { Button } from '@/components/ui/button'
import { ErrorCodes } from '@/constants'
import { useChangePasswordMutation, useLogoutMutation } from '@/queries'
import { ChangePasswordType } from '@/types'
import { describeFailure } from '@/utils/failure-text.util'
import { changePasswordSchema } from '@/validations'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

interface ChangePasswordTabProps {
  /** Left out where the form is the whole tab */
  onClose?: () => void
}

export default function ChangePasswordTab({ onClose }: ChangePasswordTabProps) {
  const changePassword = useChangePasswordMutation()
  const logout = useLogoutMutation()
  const form = useForm<ChangePasswordType>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  })

  const save = async (values: ChangePasswordType) => {
    await changePassword.mutateAsync(values)
    toast.success('Đã đổi mật khẩu. Bạn đăng nhập lại nhé.')
    logout.mutate()
  }

  return (
    <Form
      form={form}
      onSubmit={save}
      size='touch'
      className='max-w-105'
      describeError={(error) =>
        describeFailure(error, 'Chưa đổi được mật khẩu. Bạn thử lại nhé.', {
          [ErrorCodes.BAD_REQUEST]: 'Mật khẩu hiện tại chưa đúng.',
        })
      }
    >
      <div>
        <h2 className='text-lg font-bold'>Đổi mật khẩu</h2>
        <p className='text-muted-foreground text-[15px]'>
          Đổi xong bạn đăng nhập lại bằng mật khẩu mới.
        </p>
      </div>
      <FormPasswordInput
        control={form.control}
        name='currentPassword'
        label='Mật khẩu hiện tại'
        autoComplete='current-password'
      />
      <FormPasswordInput
        control={form.control}
        name='newPassword'
        label='Mật khẩu mới'
        autoComplete='new-password'
      />
      <FormPasswordInput
        control={form.control}
        name='confirmPassword'
        label='Nhập lại mật khẩu mới'
        autoComplete='new-password'
      />
      <div className='flex flex-wrap gap-3'>
        <Button type='submit' size='xl' disabled={form.formState.isSubmitting}>
          {onClose ? 'Lưu mật khẩu mới' : 'Đổi mật khẩu'}
        </Button>
        {onClose && (
          <Button type='button' variant='outline' size='xl' onClick={onClose}>
            Hủy
          </Button>
        )}
      </div>
    </Form>
  )
}
