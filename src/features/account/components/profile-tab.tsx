import { Form, FormInput } from '@/components/form'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { FILE_PURPOSE } from '@/constants'
import { useUpdateProfileMutation } from '@/features/account/account.query'
import { updateProfileSchema } from '@/features/account/account.schema'
import { UpdateProfileType } from '@/features/account/account.type'
import { useAuth } from '@/hooks'
import { useUploadFileMutation } from '@/queries/file.query'
import { useAppLoadingStore } from '@/store'
import { getInitials } from '@/utils'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import ProfileAvatarField from './profile-avatar-field'

export default function ProfileTab() {
  const common = useTranslations('common')
  const updateProfileMutation = useUpdateProfileMutation()
  const { withLoading } = useAppLoadingStore()
  const { user, setUser } = useAuth()
  const uploadFileMutation = useUploadFileMutation()

  const form = useForm<UpdateProfileType>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      fullName: user?.fullName || '',
      avatarId: undefined,
    },
  })

  useEffect(() => {
    if (user?.id) {
      form.reset({
        fullName: user.fullName || '',
        avatarId: undefined,
      })
    }
  }, [user?.id, user?.fullName, form])

  const onSubmit = async (values: UpdateProfileType) => {
    await withLoading(
      updateProfileMutation.mutateAsync(values, {
        onSuccess: (res) => {
          if (res.success) {
            toast.success(res.message)
            if (res.data) {
              setUser(res.data)
            }
          } else {
            toast.error(res.message)
          }
        },
      }),
    )
  }

  return (
    <div>
      <Form form={form} onSubmit={onSubmit} className='space-y-6'>
        <div className='flex justify-center sm:justify-start'>
          <ProfileAvatarField
            control={form.control}
            name='avatarId'
            currentImageUrl={user?.avatarUrl}
            fallback={getInitials(user?.fullName || user?.email)}
            uploadAvatar={async (file) => {
              const res = await uploadFileMutation.mutateAsync({
                file,
                purpose: FILE_PURPOSE.AVATAR,
              })

              return {
                id: res.fileId,
                url: res.url ?? '',
              }
            }}
          />
        </div>
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
          <FormInput
            control={form.control}
            label={common('full_name')}
            name='fullName'
            type='text'
            required
          />
          <Field>
            <FieldLabel htmlFor='profile-email'>{common('email')}</FieldLabel>
            <Input
              id='profile-email'
              value={user?.email ?? ''}
              readOnly
              disabled
            />
          </Field>
        </div>
        <Button type='submit' className='w-full sm:w-fit' size='lg'>
          {common('save')}
        </Button>
      </Form>
    </div>
  )
}
