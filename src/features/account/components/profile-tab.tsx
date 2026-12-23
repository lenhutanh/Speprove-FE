'use client'

import { Form, FormInput, FormSelect } from '@/components/form'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FILE_PURPOSE } from '@/constants'
import {
  CLEAR_BAND_VALUE,
  TARGET_BAND_OPTIONS,
} from '@/features/account/account.constants'
import { useUpdateProfileMutation } from '@/features/account/account.query'
import {
  profileFormSchema,
  type ProfileFormValues,
} from '@/features/account/account.schema'
import {
  buildProfileChanges,
  daysUntilExam,
} from '@/features/account/account.util'
import { useAuth } from '@/hooks'
import { useUploadFileMutation } from '@/queries/file.query'
import { useAppLoadingStore } from '@/store'
import { formatDate, formatNumber, getInitials } from '@/utils'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import ExamDateField from './exam-date-field'
import ProfileAvatarField from './profile-avatar-field'

interface ProfileTabProps {
  showStudyGoal?: boolean
}

const bandValueOf = (band: number | null | undefined) =>
  band === null || band === undefined ? CLEAR_BAND_VALUE : String(band)

export default function ProfileTab({ showStudyGoal = true }: ProfileTabProps) {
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
      targetBand: bandValueOf(user?.targetBand),
      examDate: user?.examDate ?? null,
    },
  })

  useEffect(() => {
    if (user?.id) {
      form.reset({
        fullName: user.fullName || '',
        avatarId: undefined,
        phone: user.phone || '',
        targetBand: bandValueOf(user.targetBand),
        examDate: user.examDate ?? null,
      })
    }
  }, [
    user?.id,
    user?.fullName,
    user?.phone,
    user?.targetBand,
    user?.examDate,
    form,
  ])

  const watched = useWatch({ control: form.control })
  const daysLeft = daysUntilExam(watched.examDate)
  const hasChanges =
    Object.keys(
      buildProfileChanges(
        {
          fullName: watched.fullName ?? '',
          avatarId: watched.avatarId,
          phone: watched.phone ?? '',
          targetBand: watched.targetBand ?? CLEAR_BAND_VALUE,
          examDate: watched.examDate ?? null,
        },
        user,
      ),
    ).length > 0
  const bandOptions = [
    { label: t('profile.clear_band'), value: CLEAR_BAND_VALUE },
    ...TARGET_BAND_OPTIONS,
  ]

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

        {showStudyGoal && (
          <div className='space-y-4'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <h2 className='text-sm font-semibold'>
                {t('profile.study_goal_section')}
              </h2>
              {daysLeft !== null && (
                <Badge variant='secondary'>
                  {daysLeft === 0
                    ? t('profile.exam_today')
                    : t('profile.days_left', { days: formatNumber(daysLeft) })}
                </Badge>
              )}
            </div>
            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
              <FormSelect
                control={form.control}
                name='targetBand'
                label={t('profile.target_band')}
                placeholder={t('profile.target_band_placeholder')}
                options={bandOptions}
                className='w-full'
              />
              <ExamDateField
                control={form.control}
                name='examDate'
                label={t('profile.exam_date')}
                placeholder={t('profile.exam_date_placeholder')}
                clearLabel={t('profile.clear_date')}
              />
            </div>
          </div>
        )}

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
