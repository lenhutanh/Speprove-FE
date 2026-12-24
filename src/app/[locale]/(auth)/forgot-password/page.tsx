'use client'

import { Form, FormInput } from '@/components/form'
import { ErrorCodes, VERIFY_TARGET } from '@/constants'
import { useNavigate } from '@/hooks'
import { useForgotPasswordMutation } from '@/queries'
import route from '@/routes'
import type { ForgotPasswordType } from '@/types'
import { saveOtpCooldown } from '@/utils/otp-cooldown.util'
import { forgotPasswordSchema } from '@/validations'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { AuthHeading } from '../_components/auth-heading'
import { AuthLink } from '../_components/auth-link'
import { verifyOtpPath } from '../_components/auth-path'
import { describeError } from '../_components/describe-error'
import { SubmitButton } from '../_components/submit-button'

const describeForgotError = describeError({
  [ErrorCodes.NOT_FOUND]:
    'Email này chưa có tài khoản. Kiểm tra lại giúp mình nhé.',
})

export default function ForgotPasswordPage() {
  const { mutateAsync: sendCode } = useForgotPasswordMutation()
  const navigate = useNavigate()

  const form = useForm<ForgotPasswordType>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = async ({ email }: ForgotPasswordType) => {
    const { data } = await sendCode({ email })
    saveOtpCooldown(VERIFY_TARGET.FORGOT_PASSWORD, email, data.cooldownSeconds)
    navigate(verifyOtpPath(email, VERIFY_TARGET.FORGOT_PASSWORD))
  }

  return (
    <>
      <AuthHeading title='Quên mật khẩu?'>
        Nhập email, mình gửi cho bạn mã xác minh để đặt mật khẩu mới.
      </AuthHeading>
      <Form
        form={form}
        onSubmit={onSubmit}
        size='touch'
        describeError={describeForgotError}
      >
        <FormInput
          control={form.control}
          label='Email'
          name='email'
          placeholder='ban@gmail.com'
          type='email'
          autoComplete='email'
        />
        <SubmitButton>Gửi mã</SubmitButton>
      </Form>
      <AuthLink question='Nhớ ra rồi?' href={route.login}>
        Đăng nhập
      </AuthLink>
    </>
  )
}
