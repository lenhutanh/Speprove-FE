'use client'
import { Form } from '@/components/form'
import { Button } from '@/components/ui/button'
import { Field, FieldError } from '@/components/ui/field'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp'
import {
  formatCountdown,
  HTTP_STATUS,
  OTP_TYPE,
  VERIFY_TARGET,
} from '@/constants'
import { useAuth, useNavigate } from '@/hooks'
import { isApiError } from '@/lib/api-error'
import {
  useProfileQuery,
  useResendOtpMutation,
  useVerifyForgotPasswordMutation,
  useVerifyRegisterMutation,
} from '@/queries'
import route from '@/routes'
import { useAppLoadingStore } from '@/store'
import { VerifyOtpBodyType } from '@/types'
import {
  readOtpCooldownRemaining,
  saveOtpCooldown,
} from '@/utils/otp-cooldown.util'
import { verifyOtpSchema } from '@/validations'
import { zodResolver } from '@hookform/resolvers/zod'
import { REGEXP_ONLY_DIGITS } from 'input-otp'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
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
  const [cooldown, setCooldown] = useState<number>(() =>
    email && target ? readOtpCooldownRemaining(target, email) : 0,
  )

  const navigate = useNavigate()

  useEffect(() => {
    if (!email || !target) {
      navigate(route.forgotPassword)
    }
  }, [email, target])

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  const handleResendOtp = async () => {
    if (!email || !target || cooldown > 0 || resendOtpMutation.isPending) return
    const otpType =
      target === VERIFY_TARGET.REGISTER
        ? OTP_TYPE.REGISTER
        : OTP_TYPE.FORGOT_PASSWORD

    try {
      const res = await resendOtpMutation.mutateAsync({ email, type: otpType })
      if (res.success) {
        toast.success(res.message)
        if (res.data?.cooldownSeconds) {
          setCooldown(saveOtpCooldown(target, email, res.data.cooldownSeconds))
        }
      }
    } catch (error) {
      if (isApiError(error) && error.status === HTTP_STATUS.TOO_MANY_REQUESTS) {
        const match = error.message.match(/(\d+)s\b/)
        const retrySec = match ? Number(match[1]) : 0
        if (Number.isFinite(retrySec) && retrySec > 0) {
          setCooldown(saveOtpCooldown(target, email, retrySec))
        }
      }
    }
  }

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
        <Controller
          control={form.control}
          name='otp'
          render={({ field, fieldState }) => (
            <Field
              data-invalid={Boolean(fieldState.error)}
              className='mb-5 items-center'
            >
              <InputOTP
                maxLength={6}
                pattern={REGEXP_ONLY_DIGITS}
                value={field.value}
                onChange={field.onChange}
                containerClassName='w-full justify-center'
              >
                <InputOTPGroup className='w-full justify-center gap-x-2'>
                  {Array.from({ length: 6 }).map((_, i) => (
                    <InputOTPSlot
                      className='data-[active=true]:ring-green-primary h-12 w-12 rounded-md border-l text-xl font-semibold data-[active=true]:border-none'
                      key={i}
                      index={i}
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>
              {fieldState.error?.message && (
                <FieldError className='text-center'>
                  {String(fieldState.error.message)}
                </FieldError>
              )}
            </Field>
          )}
        />
        <Button type='submit' className='w-full'>
          {common('verify')}
        </Button>
      </Form>
      <div className='text-center text-sm'>
        <span>{t('didnt_receive_code')} </span>
        <Button
          type='button'
          variant='link'
          className='h-auto p-0'
          disabled={cooldown > 0 || resendOtpMutation.isPending}
          onClick={handleResendOtp}
        >
          {cooldown > 0
            ? `${common('resend')} (${formatCountdown(cooldown)})`
            : common('resend')}
        </Button>
      </div>
    </>
  )
}
