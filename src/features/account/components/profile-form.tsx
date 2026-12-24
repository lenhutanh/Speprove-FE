import {
  Form,
  FormImageField,
  FormInput,
  FormTextarea,
} from '@/components/form'
import { Button } from '@/components/ui/button'
import { FILE_PURPOSE } from '@/constants'
import {
  ACCOUNT_LIMITS,
  INTEREST_LABELS,
  OCCUPATION_LABELS,
} from '@/features/account/account.constants'
import { useUpdateProfileMutation } from '@/features/account/account.query'
import {
  profileFormSchema,
  type ProfileFormValues,
} from '@/features/account/account.schema'
import { buildProfileChanges } from '@/features/account/account.util'
import { useAuth } from '@/hooks'
import { useUploadFileMutation } from '@/queries/file.query'
import type { UserResType } from '@/types'
import { getInitials } from '@/utils'
import { describeFailure } from '@/utils/failure-text.util'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, type Control } from 'react-hook-form'
import { toast } from 'sonner'
import { ChipGroup } from './chip-group'

interface ProfileFormProps {
  user: UserResType
  /** What learners tell about themselves; staff have no use for it */
  withIntroduction?: boolean
  onChangeEmail: () => void
  onClose: () => void
}

export function ProfileForm({
  user,
  withIntroduction = true,
  onChangeEmail,
  onClose,
}: ProfileFormProps) {
  const { setUser } = useAuth()
  const updateProfile = useUpdateProfileMutation()
  const uploadFile = useUploadFileMutation()
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      avatarId: undefined,
      fullName: user.fullName,
      phone: user.phone ?? '',
      bio: user.bio ?? '',
      occupation: user.occupation ?? null,
      interests: user.interests ?? [],
    },
  })
  const { control } = form

  const save = async (values: ProfileFormValues) => {
    const changes = buildProfileChanges(values, user)
    if (Object.keys(changes).length > 0) {
      const { data } = await updateProfile.mutateAsync(changes)
      setUser(data)
      toast.success('Đã lưu hồ sơ')
    }
    onClose()
  }

  return (
    <Form
      form={form}
      onSubmit={save}
      size='touch'
      className='space-y-5'
      describeError={(error) =>
        describeFailure(error, 'Chưa lưu được hồ sơ. Bạn thử lại nhé.')
      }
    >
      <h2 className='text-lg font-bold'>Chỉnh sửa hồ sơ</h2>
      <FormImageField
        control={control}
        name='avatarId'
        itemLabel='ảnh đại diện'
        currentImageUrl={user.avatarUrl}
        fallback={getInitials(user.fullName || user.email)}
        imageClassName='size-20 **:data-[slot=avatar-fallback]:text-2xl'
        uploadImage={async (file) => {
          const { fileId, url } = await uploadFile.mutateAsync({
            file,
            purpose: FILE_PURPOSE.AVATAR,
          })
          return { id: fileId, url: url ?? '' }
        }}
        aside={{
          title: user.email,
          chooseLabel: 'Đổi ảnh',
          actions: (
            <Button
              type='button'
              variant='link'
              onClick={onChangeEmail}
              className='h-11 p-0 text-[15px] font-semibold'
            >
              Đổi email
            </Button>
          ),
        }}
      />
      <div className='grid gap-4 sm:grid-cols-2'>
        <FormInput control={control} name='fullName' label='Họ và tên' />
        <FormInput
          control={control}
          name='phone'
          type='tel'
          label='Số điện thoại'
        />
      </div>

      {withIntroduction && <IntroductionFields control={control} />}

      <div className='flex flex-wrap gap-3'>
        <Button type='submit' size='xl' disabled={form.formState.isSubmitting}>
          Lưu thay đổi
        </Button>
        <Button type='button' variant='outline' size='xl' onClick={onClose}>
          Hủy
        </Button>
      </div>
    </Form>
  )
}

function IntroductionFields({
  control,
}: {
  control: Control<ProfileFormValues>
}) {
  return (
    <>
      <div className='border-t pt-5'>
        <h3 className='text-lg font-bold'>Giới thiệu về bạn</h3>
        <p className='text-muted-foreground text-[15px]'>
          Bạn cùng phòng luyện nói thấy phần này khi bấm vào bạn. Để trống cũng
          được.
        </p>
      </div>
      <Controller
        control={control}
        name='occupation'
        render={({ field }) => (
          <ChipGroup
            label='Bạn đang'
            options={OCCUPATION_LABELS}
            max={1}
            value={field.value ? [field.value] : []}
            onChange={([occupation]) => field.onChange(occupation ?? null)}
          />
        )}
      />
      <Controller
        control={control}
        name='interests'
        render={({ field }) => (
          <ChipGroup
            label={`Sở thích, chọn tối đa ${ACCOUNT_LIMITS.INTERESTS_MAX}`}
            options={INTEREST_LABELS}
            max={ACCOUNT_LIMITS.INTERESTS_MAX}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <FormTextarea
        control={control}
        name='bio'
        label='Vài lời giới thiệu'
        maxLength={ACCOUNT_LIMITS.BIO_MAX}
      />
    </>
  )
}
