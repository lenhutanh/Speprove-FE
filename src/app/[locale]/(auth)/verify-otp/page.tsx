'use client'

import { Form, FormCodeInput } from '@/components/form'
import { ResendCode } from '@/components/shared/resend-code'
import { ErrorCodes, OTP_TYPE, VERIFY_TARGET } from '@/constants'
import { useAuth, useNavigate } from '@/hooks'
import {
  useProfileQuery,
  useResendOtpMutation,
  useVerifyForgotPasswordMutation,
  useVerifyRegisterMutation,
} from '@/queries'
import route from '@/routes'
import type { VerifyOtpBodyType } from '@/types'
import { verifyOtpSchema } from '@/validations'
import { zodResolver } from '@hookform/resolvers/zod'
import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { AuthHeading } from '../_components/auth-heading'
import { describeError } from '../_components/describe-error'
import { SubmitButton } from '../_components/submit-button'

const OTP_TYPES: Record<string, (typeof OTP_TYPE)[keyof typeof OTP_TYPE]> = {
  [VERIFY_TARGET.REGISTER]: OTP_TYPE.REGISTER,
  [VERIFY_TARGET.FORGOT_PASSWORD]: OTP_TYPE.FORGOT_PASSWORD,
}

const describeCodeError = describeError({
  [ErrorCodes.OTP_INVALID]:
    'Mã chưa đúng hoặc đã hết hạn. Kiểm tra lại, hoặc bấm "Gửi lại mã" để nhận mã mới.',
  [ErrorCodes.NOT_FOUND]:
    'Lần đăng ký này đã hết hạn. Bạn tạo tài khoản lại giúp mình nhé.',
  [ErrorCodes.CONFLICT]: 'Email này đã xác minh rồi. Bạn đăng nhập là được.',
})

export default function VerifyOtpPage() {
  const { mutateAsync: verifyRegister } = useVerifyRegisterMutation()
  const { mutateAsync: verifyForgotPassword } =
    useVerifyForgotPasswordMutation()
  const { mutateAsync: resendOtp } = useResendOtpMutation()
  const profileQuery = useProfileQuery(false)
  const { setUser } = useAuth()
  const navigate = useNavigate()
  const searchParams = useSearchParams()
  const email = searchParams.get('email') ?? ''
  const target = searchParams.get('target') ?? ''
  const type = OTP_TYPES[target]
  const isLinkBroken = !email || !type

  useEffect(() => {
    if (isLinkBroken) navigate(route.forgotPassword, { replace: true })
  }, [isLinkBroken, navigate])

  const form = useForm<VerifyOtpBodyType>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: { email, otp: '' },
  })

  const onSubmit = async (values: VerifyOtpBodyType) => {
    if (type === OTP_TYPE.FORGOT_PASSWORD) {
      const { data } = await verifyForgotPassword(values)
      navigate(`${route.resetPassword}?token=${data.resetToken}`)
      return
    }
    await verifyRegister(values)
    const { data: profile } = await profileQuery.refetch()
    if (profile?.data) setUser(profile.data)
    navigate(route.learningPath, { replace: true })
  }

  if (isLinkBroken) return null

  return (
    <>
      <AuthHeading title='Nhập mã xác minh'>
        Mình vừa gửi mã 6 số tới {email}. Mã dùng được trong 3 phút.
      </AuthHeading>
      <Form
        form={form}
        onSubmit={onSubmit}
        size='touch'
        describeError={describeCodeError}
      >
        <FormCodeInput control={form.control} name='otp' />
        <SubmitButton>Xác minh</SubmitButton>
      </Form>
      <ResendCode
        target={target}
        email={email}
        resend={() => resendOtp({ email, type })}
      />
    </>
  )
}
