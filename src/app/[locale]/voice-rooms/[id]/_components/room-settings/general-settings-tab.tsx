'use client'

import { Col, InputField, Row, SelectField } from '@/components/form'
import PasswordField from '@/components/form/password-field'
import { Switch } from '@/components/ui/switch'
import { VOICE_ROOM_LEVEL_OPTIONS, VOICE_ROOM_TOPIC_OPTIONS } from '@/constants'
import { RoomSettingsFormValues } from '@/validations'
import React from 'react'
import { Control, UseFormSetValue } from 'react-hook-form'

interface GeneralSettingsTabProps {
  control: Control<RoomSettingsFormValues>
  isPrivate: boolean
  setValue: UseFormSetValue<RoomSettingsFormValues>
  participantOptions: { label: string; value: number; disabled: boolean }[]
}

export const GeneralSettingsTab: React.FC<GeneralSettingsTabProps> = ({
  control,
  isPrivate,
  setValue,
  participantOptions,
}) => {
  return (
    <div className='space-y-4'>
      <InputField
        control={control}
        name='title'
        label='Tiêu đề phòng'
        placeholder='VD: Luyện nói IELTS Part 1 theo chủ đề'
        required
      />

      <Row className='mb-4 gap-3'>
        <Col span={12}>
          <SelectField
            control={control}
            name='topicType'
            label='Chủ đề'
            options={VOICE_ROOM_TOPIC_OPTIONS}
            required
          />
        </Col>
        <Col span={12}>
          <SelectField
            control={control}
            name='level'
            label='Trình độ yêu cầu'
            options={VOICE_ROOM_LEVEL_OPTIONS}
            required
          />
        </Col>
      </Row>

      <SelectField
        control={control}
        name='maxParticipants'
        label='Số người tối đa'
        options={participantOptions}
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
          <PasswordField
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
