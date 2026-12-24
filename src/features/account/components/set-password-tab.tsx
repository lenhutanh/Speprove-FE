import { Form, FormPasswordInput } from '@/components/form'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks'
import { useSetPasswordMutation } from '@/queries'
import { SetPasswordType } from '@/types'
import { describeFailure } from '@/utils/failure-text.util'
import { setPasswordSchema } from '@/validations'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { isRecentSignInRequired, SignInAgain } from './sign-in-again'

interface SetPasswordTabProps {
  /** Left out where the form is the whole tab */
  onClose?: () => void
}

export default function SetPasswordTab({ onClose }: SetPasswordTabProps) {
  const [mustSignIn, setMustSignIn] = useState(false)
  const { user, setUser } = useAuth()
  const setPassword = useSetPasswordMutation()
  const form = useForm<SetPasswordType>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  const save = async (values: SetPasswordType) => {
    try {
      await setPassword.mutateAsync(values)
      toast.success('Đã đặt mật khẩu')
      onClose?.()
      if (user) setUser({ ...user, hasPassword: true })
    } catch (error) {
      if (!isRecentSignInRequired(error)) throw error
      setMustSignIn(true)
    }
  }

  if (mustSignIn) {
    return (
      <SignInAgain action='đặt mật khẩu' onClose={() => setMustSignIn(false)} />
    )
  }

  return (
    <Form
      form={form}
      onSubmit={save}
      size='touch'
      className='max-w-105'
      describeError={(error) =>
        describeFailure(error, 'Chưa đặt được mật khẩu. Bạn thử lại nhé.')
      }
    >
      <div>
        <h2 className='text-lg font-bold'>Đặt mật khẩu</h2>
        <p className='text-muted-foreground text-[15px]'>
          Bạn đang đăng nhập bằng Google. Đặt thêm mật khẩu thì đăng nhập bằng
          email cũng được.
        </p>
      </div>
      <FormPasswordInput
        control={form.control}
        name='password'
        label='Mật khẩu'
        autoComplete='new-password'
      />
      <FormPasswordInput
        control={form.control}
        name='confirmPassword'
        label='Nhập lại mật khẩu'
        autoComplete='new-password'
      />
      <div className='flex flex-wrap gap-3'>
        <Button type='submit' size='xl' disabled={form.formState.isSubmitting}>
          Lưu mật khẩu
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
