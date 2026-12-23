'use client'

import { FormImageField } from '@/components/form'
import type { UploadImageResult } from '@/components/shared/image-upload'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'

type ProfileAvatarFieldProps<T extends FieldValues> = {
  control: Control<T>
  name: FieldPath<T>
  label?: string
  currentImageUrl?: string | null
  fallback?: string
  disabled?: boolean
  required?: boolean
  className?: string
  align?: 'start' | 'center'
  avatarClassName?: string
  accept?: string
  uploadAvatar: (file: File) => Promise<UploadImageResult>
  onUploaded?: (file: UploadImageResult) => void
  onRemoved?: () => void
}

export default function ProfileAvatarField<T extends FieldValues>({
  avatarClassName,
  uploadAvatar,
  ...props
}: ProfileAvatarFieldProps<T>) {
  return (
    <FormImageField
      {...props}
      itemLabel='ảnh đại diện'
      shape='circle'
      imageClassName={avatarClassName}
      uploadImage={uploadAvatar}
    />
  )
}
