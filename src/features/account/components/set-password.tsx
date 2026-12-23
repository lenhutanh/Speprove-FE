import { Form, FormPasswordInput } from '@/components/form'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks'
import { useSetPasswordMutation } from '@/queries'
import { useAppLoadingStore } from '@/store'
import { SetPasswordType } from '@/types'
import { setPasswordSchema } from '@/validations'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

const defaultValues: SetPasswordType = {
  password: '',
  confirmPassword: '',
}

export default function SetPasswordTab() {
  const common = useTranslations('common')
  const setPasswordMutation = useSetPasswordMutation()
  const { withLoading } = useAppLoadingStore()
  const { user, setUser } = useAuth()

  const form = useForm<SetPasswordType>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues,
  })

  const onSubmit = async (values: SetPasswordType) => {
    await withLoading(
      setPasswordMutation.mutateAsync(values, {
        onSuccess: (res) => {
          if (res.success) {
            toast.success(res.message)
            if (user) {
              setUser({ ...user, hasPassword: true })
            }
            form.reset(defaultValues)
          } else {
            toast.error(res.message)
          }
        },
      }),
    )
  }

  return (
    <div className='mx-auto w-full max-w-md'>
      <Form form={form} onSubmit={onSubmit}>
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
        <Button type='submit' className='w-full' size='lg'>
          {common('save')}
        </Button>
      </Form>
    </div>
  )
}
