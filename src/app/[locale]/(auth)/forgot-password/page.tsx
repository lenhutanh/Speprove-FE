'use client'

import { Form, FormInput } from '@/components/form'
import { Button } from '@/components/ui/button'
import { VERIFY_TARGET } from '@/constants'
import { useNavigate } from '@/hooks'
import { useForgotPasswordMutation } from '@/queries'
import route from '@/routes'
import { useAppLoadingStore } from '@/store'
import { ForgotPasswordType } from '@/types'
import { saveOtpCooldown } from '@/utils/otp-cooldown.util'
import { forgotPasswordSchema } from '@/validations'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

export default function ForgotPasswordPage() {
  const t = useTranslations('auth.forgot_password')
  const common = useTranslations('common')
  const forgotPasswordMutation = useForgotPasswordMutation()
  const { withLoading } = useAppLoadingStore()
  const navigate = useNavigate()

  const form = useForm<ForgotPasswordType>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  })

  const onSubmit = async (values: ForgotPasswordType) => {
    await withLoading(
      forgotPasswordMutation.mutateAsync(values, {
        onSuccess: async (res) => {
          if (res.success) {
            if (res.data?.cooldownSeconds) {
              saveOtpCooldown(
                VERIFY_TARGET.FORGOT_PASSWORD,
                values.email,
                res.data.cooldownSeconds,
              )
            }
            toast.success(res.message)
            navigate(
              `${route.verifyOtp}?email=${values.email}&target=${VERIFY_TARGET.FORGOT_PASSWORD}`,
            )
          }
        },
      }),
    )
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
        <FormInput
          control={form.control}
          label={common('email')}
          name='email'
          placeholder={common('email_placeholder')}
          type='email'
          required
        />
        <Button type='submit' className='w-full'>
          {common('send')}
        </Button>
        <Button
          type='button'
          variant='secondary'
          className='w-full'
          onClick={() => navigate(route.login)}
        >
          {common('back_to_login')}
        </Button>
      </Form>
    </>
  )
}
