'use client'
import { Form } from '@/components/form'
import { Button } from '@/components/ui/button'
import { Field, FieldError } from '@/components/ui/field'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp'
import { VERIFY_TARGET } from '@/constants'
import { useNavigate } from '@/hooks'
import {
  useVerifyForgotPasswordMutation,
  useVerifyRegisterMutation,
} from '@/queries'
import route from '@/routes'
import { useAppLoadingStore } from '@/store'
import { VerifyOtpBodyType } from '@/types'
import { verifyOtpSchema } from '@/validations'
import { zodResolver } from '@hookform/resolvers/zod'
import { REGEXP_ONLY_DIGITS } from 'input-otp'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'

export default function VerifyOtpPage() {
  const t = useTranslations('auth.verify_otp')
  const common = useTranslations('common')
  const verifyRegisterMutation = useVerifyRegisterMutation()
  const verifyForgotPasswordMutation = useVerifyForgotPasswordMutation()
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
          verifyRegisterMutation.mutateAsync(values, {
            onSuccess: (res) => {
              if (res.success) {
                navigate(route.login)
                toast.success(res.message)
              } else {
                toast.error(res.message)
              }
            },
          }),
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
          className='text-primary h-auto p-0 font-medium underline-offset-4 hover:underline'
          variant={'ghost'}
        >
          {common('resend')}
        </Button>
      </div>
    </>
  )
}
