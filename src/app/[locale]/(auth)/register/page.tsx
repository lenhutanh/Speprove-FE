'use client'

import { Form, FormInput, FormPasswordInput } from '@/components/form'
import { Credit } from '@/components/shared/credit'
import { ErrorCodes, VERIFY_TARGET } from '@/constants'
import { WELCOME_CREDITS } from '@/features/billing/pricing.constants'
import { useNavigate } from '@/hooks'
import { Link } from '@/i18n/navigation'
import { useRegisterMutation } from '@/queries'
import route from '@/routes'
import type { RegisterBodyType } from '@/types'
import { saveOtpCooldown } from '@/utils/otp-cooldown.util'
import { registerSchema } from '@/validations'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { AuthHeading } from '../_components/auth-heading'
import { AuthLink } from '../_components/auth-link'
import { verifyOtpPath } from '../_components/auth-path'
import { describeError } from '../_components/describe-error'
import { GoogleSignIn } from '../_components/google-sign-in'
import { SubmitButton } from '../_components/submit-button'

const describeRegisterError = describeError({
  [ErrorCodes.DUPLICATE_ENTRY]: (
    <>
      Email này đã có tài khoản.{' '}
      <Link
        href={route.login}
        className='font-semibold underline underline-offset-4'
      >
        Đăng nhập
      </Link>{' '}
      hoặc dùng email khác nhé.
    </>
  ),
})

export default function RegisterPage() {
  const { mutateAsync: register } = useRegisterMutation()
  const navigate = useNavigate()

  const form = useForm<RegisterBodyType>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      fullName: '',
      password: '',
      confirmPassword: '',
    },
  })

  const onSubmit = async (values: RegisterBodyType) => {
    const { data } = await register(values)
    saveOtpCooldown(VERIFY_TARGET.REGISTER, values.email, data.cooldownSeconds)
    navigate(verifyOtpPath(values.email, VERIFY_TARGET.REGISTER))
  }

  return (
    <>
      <AuthHeading title='Tạo tài khoản'>
        Tặng <Credit amount={WELCOME_CREDITS} />, đủ cho 3 buổi luyện đầu tiên.
      </AuthHeading>
      <Form
        form={form}
        onSubmit={onSubmit}
        size='touch'
        describeError={describeRegisterError}
      >
        <FormInput
          control={form.control}
          label='Họ tên'
          name='fullName'
          autoComplete='name'
        />
        <FormInput
          control={form.control}
          label='Email'
          name='email'
          placeholder='ban@gmail.com'
          type='email'
          autoComplete='email'
        />
        <FormPasswordInput
          control={form.control}
          label='Mật khẩu'
          name='password'
          autoComplete='new-password'
        />
        <FormPasswordInput
          control={form.control}
          label='Nhập lại mật khẩu'
          name='confirmPassword'
          autoComplete='new-password'
        />
        <SubmitButton>Tạo tài khoản</SubmitButton>
      </Form>
      <GoogleSignIn returnUrl={null} />
      <AuthLink question='Đã có tài khoản?' href={route.login}>
        Đăng nhập
      </AuthLink>
    </>
  )
}
