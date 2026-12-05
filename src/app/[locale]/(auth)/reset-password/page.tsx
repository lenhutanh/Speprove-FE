'use client'

import { Form, FormPasswordInput } from '@/components/form'
import { Button } from '@/components/ui/button'
import { useNavigate } from '@/hooks'
import { useResetPasswordMutation } from '@/queries'
import route from '@/routes'
import { useAppLoadingStore } from '@/store'
import { ResetPasswordType } from '@/types'
import { resetPasswordSchema } from '@/validations'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

export default function ResetPasswordPage() {
  const t = useTranslations('auth.reset_password')
  const common = useTranslations('common')
  const resetPasswordMutation = useResetPasswordMutation()
  const { withLoading } = useAppLoadingStore()
  const navigate = useNavigate()
  const searchParams = useSearchParams()
  const resetToken = searchParams.get('token')

  useEffect(() => {
    if (!resetToken) {
      navigate(route.forgotPassword)
    }
  }, [resetToken])

  const form = useForm<ResetPasswordType>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      resetToken: resetToken || '',
      newPassword: '',
      confirmPassword: '',
    },
  })

  const onSubmit = async (values: ResetPasswordType) => {
    await withLoading(
      resetPasswordMutation.mutateAsync(values, {
        onSuccess: (res) => {
          if (res.success) {
            toast.success(res.message)
            navigate(route.login)
          } else {
            toast.error(res.message)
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
        <FormPasswordInput
          control={form.control}
          label={common('new_password')}
          name='newPassword'
          placeholder={common('password_placeholder')}
          required
        />
        <FormPasswordInput
          control={form.control}
          label={common('confirm_password')}
          name='confirmPassword'
          placeholder={common('password_placeholder')}
          required
        />
        <Button type='submit' className='w-full'>
          {common('confirm')}
        </Button>
      </Form>
    </>
  )
}
