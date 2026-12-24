'use client'

import { Form, FormInput, FormPasswordInput } from '@/components/form'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ErrorCodes } from '@/constants'
import { useAuth, useNavigate } from '@/hooks'
import { Link } from '@/i18n/navigation'
import { useLoginMutation, useProfileQuery } from '@/queries'
import route from '@/routes'
import type { LoginBodyType } from '@/types'
import { getLandingPath } from '@/utils/safe-redirect.util'
import { loginSchema } from '@/validations'
import { zodResolver } from '@hookform/resolvers/zod'
import { TriangleAlert } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { AuthHeading } from '../_components/auth-heading'
import { AuthLink } from '../_components/auth-link'
import { describeError } from '../_components/describe-error'
import { GoogleSignIn } from '../_components/google-sign-in'
import { SubmitButton } from '../_components/submit-button'

const describeLoginError = describeError({
  [ErrorCodes.INVALID_CREDENTIALS]:
    'Email hoặc mật khẩu chưa đúng. Bạn thử lại, hoặc đặt mật khẩu mới.',
})

export default function LoginPage() {
  const { mutateAsync: login } = useLoginMutation()
  const profileQuery = useProfileQuery(false)
  const { setUser } = useAuth()
  const navigate = useNavigate()
  const searchParams = useSearchParams()
  const returnUrl = searchParams.get('returnUrl')
  const hasGoogleFailed = searchParams.has('errorCode')

  const form = useForm<LoginBodyType>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values: LoginBodyType) => {
    await login(values)
    const { data: profile } = await profileQuery.refetch()
    if (!profile?.data) return
    setUser(profile.data)
    navigate(getLandingPath(profile.data, returnUrl), { replace: true })
  }

  return (
    <>
      <AuthHeading title='Chào bạn quay lại'>
        Đăng nhập để đi tiếp lộ trình của mình.
      </AuthHeading>
      {hasGoogleFailed && !form.formState.isSubmitted && (
        <Alert variant='error' className='rounded-xl'>
          <TriangleAlert />
          <AlertDescription className='block text-[15px]'>
            Chưa đăng nhập được bằng Google. Bạn thử lại, hoặc dùng email và mật
            khẩu nhé.
          </AlertDescription>
        </Alert>
      )}
      <Form
        form={form}
        onSubmit={onSubmit}
        size='touch'
        describeError={describeLoginError}
      >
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
          autoComplete='current-password'
        />
        <div className='flex justify-end'>
          <Link
            href={route.forgotPassword}
            className='text-primary flex min-h-8 items-center text-[15px] font-semibold underline underline-offset-4'
          >
            Quên mật khẩu?
          </Link>
        </div>
        <SubmitButton>Đăng nhập</SubmitButton>
      </Form>
      <GoogleSignIn returnUrl={returnUrl} />
      <AuthLink question='Chưa có tài khoản?' href={route.register}>
        Tạo tài khoản
      </AuthLink>
    </>
  )
}
