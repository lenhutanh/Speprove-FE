'use client'
import { Form, FormCodeInput } from '@/components/form'
import { ResendCode } from '@/components/shared/resend-code'
import { Button } from '@/components/ui/button'
import { OTP_TYPE, VERIFY_TARGET } from '@/constants'
import { useAuth, useNavigate } from '@/hooks'
import {
  useProfileQuery,
  useResendOtpMutation,
  useVerifyForgotPasswordMutation,
  useVerifyRegisterMutation,
} from '@/queries'
import route from '@/routes'
import { useAppLoadingStore } from '@/store'
import { VerifyOtpBodyType } from '@/types'
import { verifyOtpSchema } from '@/validations'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

export default function VerifyOtpPage() {
  const t = useTranslations('auth.verify_otp')
  const common = useTranslations('common')
  const verifyRegisterMutation = useVerifyRegisterMutation()
  const profileQuery = useProfileQuery(false)
  const { setUser } = useAuth()
  const verifyForgotPasswordMutation = useVerifyForgotPasswordMutation()
  const resendOtpMutation = useResendOtpMutation()
  const { withLoading } = useAppLoadingStore()
  const searchParams = useSearchParams()
  const email = searchParams.get('email')
  const target = searchParams.get('target')

  const navigate = useNavigate()

  useEffect(() => {
    if (!email || !target) {
      navigate(route.forgotPassword)
    }
  }, [email, target])

  const form = useForm<VerifyOtpBodyType>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: {
      email: email ?? '',
      otp: '',
    },
  })

  const onSubmit = async (values: VerifyOtpBodyType) => {
    switch (target) {
      case VERIFY_TARGET.REGISTER:
        await withLoading(
          (async () => {
            const res = await verifyRegisterMutation.mutateAsync(values)
            if (!res.success) {
              toast.error(res.message)
              return
            }
            const { data: profileRes } = await profileQuery.refetch()
            if (profileRes?.data) setUser(profileRes.data)
            toast.success(res.message)
            navigate(route.learningPath)
          })(),
        )
        break
      case VERIFY_TARGET.FORGOT_PASSWORD:
        await withLoading(
          verifyForgotPasswordMutation.mutateAsync(values, {
            onSuccess: (res) => {
              if (res.success && res.data.resetToken) {
                toast.success(res.message)
                navigate(`${route.resetPassword}?token=${res.data.resetToken}`)
              } else {
                toast.error(res.message)
              }
            },
          }),
        )
        break
      default:
        toast.error(t('invalid_target'))
        return
    }
  }

  return (
    <>
      <div className='text-center'>
        <h1 className='text-2xl font-bold'>{t('title')}</h1>
        <span className='text-muted-foreground text-sm'>
          {t('description')}
        </span>
      </div>
      <Form form={form} onSubmit={onSubmit}>
        <FormCodeInput control={form.control} name='otp' />
        <Button type='submit' className='w-full'>
          {common('verify')}
        </Button>
      </Form>
      {email && target && (
        <div className='text-center'>
          <ResendCode
            target={target}
            email={email}
            resend={() =>
              resendOtpMutation.mutateAsync({
                email,
                type:
                  target === VERIFY_TARGET.REGISTER
                    ? OTP_TYPE.REGISTER
                    : OTP_TYPE.FORGOT_PASSWORD,
              })
            }
          />
        </div>
      )}
    </>
  )
}
