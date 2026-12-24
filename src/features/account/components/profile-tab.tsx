'use client'

import { Form, FormInput } from '@/components/form'
import { Button } from '@/components/ui/button'
import { FILE_PURPOSE } from '@/constants'
import { useUpdateProfileMutation } from '@/features/account/account.query'
import {
  profileFormSchema,
  type ProfileFormValues,
} from '@/features/account/account.schema'
import { buildProfileChanges } from '@/features/account/account.util'
import { useAuth } from '@/hooks'
import { useUploadFileMutation } from '@/queries/file.query'
import { useAppLoadingStore } from '@/store'
import { formatDate, getInitials } from '@/utils'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import ProfileAvatarField from './profile-avatar-field'

export default function ProfileTab() {
  const common = useTranslations('common')
  const t = useTranslations('account')
  const updateProfileMutation = useUpdateProfileMutation()
  const { withLoading } = useAppLoadingStore()
  const { user, setUser } = useAuth()
  const uploadFileMutation = useUploadFileMutation()

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      fullName: user?.fullName || '',
      avatarId: undefined,
      phone: user?.phone || '',
    },
  })

  useEffect(() => {
    if (user?.id) {
      form.reset({
        fullName: user.fullName || '',
        avatarId: undefined,
        phone: user.phone || '',
      })
    }
  }, [user?.id, user?.fullName, user?.phone, form])

  const watched = useWatch({ control: form.control })
  const hasChanges =
    Object.keys(
      buildProfileChanges(
        {
          fullName: watched.fullName ?? '',
          avatarId: watched.avatarId,
          phone: watched.phone ?? '',
        },
        user,
      ),
    ).length > 0

  const onSubmit = async (values: ProfileFormValues) => {
    const changes = buildProfileChanges(values, user)
    if (Object.keys(changes).length === 0) return

    await withLoading(
      updateProfileMutation.mutateAsync(changes, {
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
        <ProfileAvatarField
          control={form.control}
          name='avatarId'
          align='center'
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
        <div className='text-center'>
          <p className='text-sm font-medium'>{user?.email}</p>
          <p className='text-muted-foreground text-xs'>
            {t('joined_at', { date: formatDate(user?.createdAt) })}
          </p>
        </div>

        <div className='space-y-4'>
          <h2 className='text-sm font-semibold'>
            {t('profile.personal_section')}
          </h2>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
            <FormInput
              control={form.control}
              label={common('full_name')}
              name='fullName'
              type='text'
              required
            />
            <FormInput
              control={form.control}
              label={t('profile.phone')}
              name='phone'
              type='tel'
              placeholder={t('profile.phone_placeholder')}
            />
          </div>
        </div>

        <Button
          type='submit'
          disabled={!hasChanges || updateProfileMutation.isPending}
          className='w-full sm:w-fit'
          size='lg'
        >
          {common('save')}
        </Button>
      </Form>
    </div>
  )
}
