'use client'

import { Form, FormPasswordInput } from '@/components/form'
import { ErrorCodes } from '@/constants'
import { useNavigate } from '@/hooks'
import { useResetPasswordMutation } from '@/queries'
import route from '@/routes'
import type { ResetPasswordType } from '@/types'
import { resetPasswordSchema } from '@/validations'
import { zodResolver } from '@hookform/resolvers/zod'
import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { AuthHeading } from '../_components/auth-heading'
import { AuthLink } from '../_components/auth-link'
import { describeError } from '../_components/describe-error'
import { SubmitButton } from '../_components/submit-button'

const describeResetError = describeError({
  [ErrorCodes.BAD_REQUEST]:
    'Lần đặt lại mật khẩu này đã hết hạn. Bạn lấy mã mới giúp mình nhé.',
})

export default function ResetPasswordPage() {
  const { mutateAsync: resetPassword } = useResetPasswordMutation()
  const navigate = useNavigate()
  const resetToken = useSearchParams().get('token') ?? ''

  useEffect(() => {
    if (!resetToken) navigate(route.forgotPassword, { replace: true })
  }, [navigate, resetToken])

  const form = useForm<ResetPasswordType>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { resetToken, newPassword: '', confirmPassword: '' },
  })

  const onSubmit = async (values: ResetPasswordType) => {
    await resetPassword(values)
    toast.success('Đã đổi mật khẩu. Bạn đăng nhập lại nhé.')
    navigate(route.login)
  }

  return (
    <>
      <AuthHeading title='Đặt mật khẩu mới'>
        Xong bước này là bạn đăng nhập lại được ngay.
      </AuthHeading>
      <Form
        form={form}
        onSubmit={onSubmit}
        size='touch'
        describeError={describeResetError}
      >
        <FormPasswordInput
          control={form.control}
          label='Mật khẩu mới'
          name='newPassword'
          autoComplete='new-password'
        />
        <FormPasswordInput
          control={form.control}
          label='Nhập lại mật khẩu mới'
          name='confirmPassword'
          autoComplete='new-password'
        />
        <SubmitButton>Lưu mật khẩu</SubmitButton>
      </Form>
      <AuthLink question='Nhớ mật khẩu rồi?' href={route.login}>
        Đăng nhập
      </AuthLink>
    </>
  )
}
