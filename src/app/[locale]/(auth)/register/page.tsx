'use client'
import { googleIcon } from '@/assets/images'
import { Form, FormInput, FormPasswordInput } from '@/components/form'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { VERIFY_TARGET } from '@/constants'
import { useNavigate } from '@/hooks'
import { Link } from '@/i18n/navigation'
import { useRegisterMutation } from '@/queries'
import route from '@/routes'
import { useAppLoadingStore } from '@/store'
import { RegisterBodyType } from '@/types'
import { saveOtpCooldown } from '@/utils/otp-cooldown.util'
import { registerSchema } from '@/validations'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

export default function RegisterPage() {
  const t = useTranslations('auth.register')
  const common = useTranslations('common')
  const registerMutation = useRegisterMutation()
  const { withLoading } = useAppLoadingStore()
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
    await withLoading(
      registerMutation.mutateAsync(values, {
        onSuccess: (res) => {
          if (res.success) {
            if (res.data?.cooldownSeconds) {
              saveOtpCooldown(
                VERIFY_TARGET.REGISTER,
                values.email,
                res.data.cooldownSeconds,
              )
            }
            toast.success(res.message)
            navigate(
              `${route.verifyOtp}?email=${values.email}&target=${VERIFY_TARGET.REGISTER}`,
            )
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
        <FormInput
          control={form.control}
          label={common('full_name')}
          name='fullName'
          placeholder={common('full_name')}
          required
        />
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
        <FormPasswordInput
          control={form.control}
          label={common('confirm_password')}
          name='confirmPassword'
          placeholder={common('password_placeholder')}
          required
        />
        <Button type='submit' className='w-full'>
          {common('sign_up')}
        </Button>
      </Form>
      <div className='flex items-center gap-2'>
        <Separator className='flex-1' />
        <span className='text-muted-foreground text-sm whitespace-nowrap'>
          {common('or_continue_with')}
        </span>
        <Separator className='flex-1' />
      </div>
      <Button type='button' variant={'outline'} className='w-full'>
        <Image src={googleIcon} alt='Google Icon' width={20} height={20} />
        {t('sign_up_with', { name: 'Google' })}
      </Button>
      <div className='text-center text-sm'>
        <span>{common('already_have_account')} </span>
        <Link
          href={route.login}
          className='text-primary font-medium underline-offset-4 hover:underline'
        >
          {common('login')}
        </Link>
      </div>
    </>
  )
}
