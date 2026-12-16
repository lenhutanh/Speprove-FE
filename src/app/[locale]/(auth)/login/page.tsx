'use client'
import { googleIcon } from '@/assets'
import { Form, FormInput, FormPasswordInput } from '@/components/form'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import envConfig from '@/config/env'
import { ErrorCodes } from '@/constants'
import { useAuth, useNavigate } from '@/hooks'
import { Link } from '@/i18n/navigation'
import { useLoginMutation, useProfileQuery } from '@/queries'
import route from '@/routes'
import { useAppLoadingStore } from '@/store'
import { LoginBodyType } from '@/types'
import {
  getSafeReturnPath,
  storePendingReturnUrl,
} from '@/utils/safe-redirect.util'
import { loginSchema } from '@/validations'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

const oauthErrorCodes = new Set<string>([
  ErrorCodes.OAUTH_STATE_INVALID,
  ErrorCodes.GOOGLE_EMAIL_NOT_VERIFIED,
  ErrorCodes.GOOGLE_ACCOUNT_CONFLICT,
  ErrorCodes.GOOGLE_ACCOUNT_MISMATCH,
  ErrorCodes.GOOGLE_TOKEN_INVALID,
])

export default function LoginPage() {
  const t = useTranslations('auth.login')
  const common = useTranslations('common')
  const loginMutation = useLoginMutation()
  const profileQuery = useProfileQuery(false)
  const { setUser } = useAuth()
  const { withLoading } = useAppLoadingStore()
  const navigate = useNavigate()
  const replaceNavigate = useNavigate(false)
  const searchParams = useSearchParams()
  const returnUrl = searchParams.get('returnUrl')
  const errorCode = searchParams.get('errorCode')

  const form = useForm<LoginBodyType>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = async (values: LoginBodyType) => {
    return withLoading(
      (async () => {
        const res = await loginMutation.mutateAsync(values)

        if (res.success) {
          const { data: profileRes } = await profileQuery.refetch()
          if (profileRes?.data) {
            setUser(profileRes.data)
            const hasAdminAccess =
              (profileRes.data.group?.permissions?.length ?? 0) > 0
            const isDefaultLanding = !returnUrl || returnUrl === route.home
            navigate(
              isDefaultLanding && hasAdminAccess
                ? route.admin
                : getSafeReturnPath(returnUrl),
            )
          }
        }

        return res
      })(),
    )
  }

  const handleGoogleLogin = () => {
    storePendingReturnUrl(returnUrl)

    const googleLoginUrl = new URL(
      `${envConfig.NEXT_PUBLIC_API_ENDPOINT_URL}/api/v1/auth/google`,
    )

    window.location.href = googleLoginUrl.toString()
  }

  useEffect(() => {
    if (!errorCode || !oauthErrorCodes.has(errorCode)) return

    toast.error(common('generic_error'))
    replaceNavigate(route.login, { replace: true })
  }, [errorCode])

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
        <FormPasswordInput
          control={form.control}
          label={common('password')}
          name='password'
          placeholder={common('password_placeholder')}
          required
        />
        <div className='flex justify-end'>
          <Link
            href={route.forgotPassword}
            className='text-sm underline-offset-4 hover:underline'
          >
            {common('forgot_password')}
          </Link>
        </div>
        <Button type='submit' className='w-full'>
          {common('login')}
        </Button>
      </Form>
      <div className='flex items-center gap-2'>
        <Separator className='flex-1' />
        <span className='text-muted-foreground text-sm whitespace-nowrap'>
          {common('or_continue_with')}
        </span>
        <Separator className='flex-1' />
      </div>
      <Button
        variant={'outline'}
        className='w-full'
        onClick={handleGoogleLogin}
      >
        <Image src={googleIcon} alt='Google Icon' width={20} height={20} />
        {t('login_with', { name: 'Google' })}
      </Button>
      <div className='text-center text-sm'>
        <span>{common('dont_have_account')} </span>
        <Link
          href={route.register}
          className='text-primary font-medium underline-offset-4 hover:underline'
        >
          {common('sign_up')}
        </Link>
      </div>
    </>
  )
}
