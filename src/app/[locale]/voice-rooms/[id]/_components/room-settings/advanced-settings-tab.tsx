'use client'

import { FormSelect } from '@/components/form'
import { Field } from '@/components/ui/field'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { VOICE_ROOM_CONFIG, VOICE_ROOM_POLICY_OPTIONS } from '@/constants'
import { RoomSettingsFormValues } from '@/validations'
import React from 'react'
import { Controller, useFormContext } from 'react-hook-form'

interface AdvancedSettingsTabProps {
  isWelcomeEnabled: boolean
}

export const AdvancedSettingsTab: React.FC<AdvancedSettingsTabProps> = ({
  isWelcomeEnabled,
}) => {
  const { control, setValue } = useFormContext<RoomSettingsFormValues>()
  return (
    <div className='space-y-4'>
      <FormSelect
        control={control}
        name='speakingPolicy'
        label='Phát biểu'
        options={VOICE_ROOM_POLICY_OPTIONS}
        required
      />

      <FormSelect
        control={control}
        name='questionPinPolicy'
        label='Ghim câu hỏi'
        options={VOICE_ROOM_POLICY_OPTIONS}
        required
      />

      <div className='space-y-2'>
        <div className='flex items-center justify-between'>
          <label className='text-sm font-medium'>
            Tin nhắn chào mừng tự động
          </label>
          <Switch
            checked={isWelcomeEnabled}
            onCheckedChange={(checked) =>
              setValue('isWelcomeEnabled', checked, { shouldValidate: true })
            }
          />
        </div>

        {isWelcomeEnabled && (
          <Controller
            control={control}
            name='welcomeMessage'
            render={({ field }) => (
              <Field className='gap-1.5'>
                <Textarea
                  {...field}
                  value={field.value || ''}
                  placeholder='VD: Chào mừng [username] đã đến với phòng luyện nói!'
                  maxLength={VOICE_ROOM_CONFIG.MAX_WELCOME_MESSAGE_LENGTH}
                  rows={3}
                  className='resize-none text-xs'
                />
                <div className='text-muted-foreground flex items-center justify-between text-[11px]'>
                  <span>
                    Dùng <code>[username]</code> để tự động chèn tên
                  </span>
                  <span>
                    {(field.value || '').length}/
                    {VOICE_ROOM_CONFIG.MAX_WELCOME_MESSAGE_LENGTH}
                  </span>
                </div>
              </Field>
            )}
          />
        )}
      </div>
    </div>
  )
}
