import { Form, FormPasswordInput } from '@/components/form'
import { Button } from '@/components/ui/button'
import { useChangePasswordMutation, useLogoutMutation } from '@/queries'
import { ChangePasswordType } from '@/types'
import { changePasswordSchema } from '@/validations'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

export default function ChangePasswordTab() {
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
    const { message } = await changePassword.mutateAsync(values)
    toast.success(message)
    logout.mutate()
  }

  return (
    <Form form={form} onSubmit={save} size='touch' className='max-w-105'>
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
      <Button type='submit' size='xl' disabled={form.formState.isSubmitting}>
        Đổi mật khẩu
      </Button>
    </Form>
  )
}
