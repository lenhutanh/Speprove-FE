'use client'

import { FormInput, FormPasswordInput, FormSelect } from '@/components/form'
import { Switch } from '@/components/ui/switch'
import { VOICE_ROOM_LEVEL_OPTIONS, VOICE_ROOM_TOPIC_OPTIONS } from '@/constants'
import { RoomSettingsFormValues } from '@/validations'
import React from 'react'
import { useFormContext } from 'react-hook-form'

interface GeneralSettingsTabProps {
  isPrivate: boolean
  participantOptions: { label: string; value: number; disabled: boolean }[]
}

export const GeneralSettingsTab: React.FC<GeneralSettingsTabProps> = ({
  isPrivate,
  participantOptions,
}) => {
  const { control, setValue } = useFormContext<RoomSettingsFormValues>()
  return (
    <div className='space-y-4'>
      <FormInput
        control={control}
        name='title'
        label='Tiêu đề phòng'
        placeholder='VD: Luyện nói IELTS Part 1 theo chủ đề'
        required
      />

      <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
        <FormSelect
          control={control}
          name='topicType'
          label='Chủ đề'
          options={VOICE_ROOM_TOPIC_OPTIONS}
          required
        />
        <FormSelect
          control={control}
          name='level'
          label='Trình độ yêu cầu'
          options={VOICE_ROOM_LEVEL_OPTIONS}
          required
        />
      </div>

      <FormSelect
        control={control}
        name='maxParticipants'
        label='Số người tối đa'
        options={participantOptions}
        valueAsNumber
        required
      />

      <div className='space-y-2'>
        <div className='flex items-center justify-between'>
          <label className='text-sm font-medium'>Phòng riêng tư (Mã PIN)</label>
          <Switch
            checked={isPrivate}
            onCheckedChange={(checked) =>
              setValue('isPrivate', checked, { shouldValidate: true })
            }
          />
        </div>

        {isPrivate && (
          <FormPasswordInput
            control={control}
            name='pinCode'
            label='Mã PIN bảo mật'
            placeholder='Nhập đúng 6 chữ số'
            required
          />
        )}
      </div>
    </div>
  )
}
