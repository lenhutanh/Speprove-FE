'use client'

import { SelectField } from '@/components/form'
import { FormControl, FormField, FormItem } from '@/components/ui/form'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { VOICE_ROOM_CONFIG, VOICE_ROOM_POLICY_OPTIONS } from '@/constants'
import { RoomSettingsFormValues } from '@/validations'
import React from 'react'
import { Control, UseFormSetValue } from 'react-hook-form'

interface AdvancedSettingsTabProps {
  control: Control<RoomSettingsFormValues>
  isWelcomeEnabled: boolean
  setValue: UseFormSetValue<RoomSettingsFormValues>
}

export const AdvancedSettingsTab: React.FC<AdvancedSettingsTabProps> = ({
  control,
  isWelcomeEnabled,
  setValue,
}) => {
  return (
    <div className='space-y-4'>
      <SelectField
        control={control}
        name='speakingPolicy'
        label='Phát biểu'
        options={VOICE_ROOM_POLICY_OPTIONS}
        required
      />

      <SelectField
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
          <FormField
            control={control}
            name='welcomeMessage'
            render={({ field }) => (
              <FormItem className='gap-1.5'>
                <FormControl>
                  <Textarea
                    {...field}
                    value={field.value || ''}
                    placeholder='VD: Chào mừng [username] đã đến với phòng luyện nói!'
                    maxLength={VOICE_ROOM_CONFIG.MAX_WELCOME_MESSAGE_LENGTH}
                    rows={3}
                    className='resize-none text-xs'
                  />
                </FormControl>
                <div className='text-muted-foreground flex items-center justify-between text-[11px]'>
                  <span>
                    Dùng <code>[username]</code> để tự động chèn tên
                  </span>
                  <span>
                    {(field.value || '').length}/
                    {VOICE_ROOM_CONFIG.MAX_WELCOME_MESSAGE_LENGTH}
                  </span>
                </div>
              </FormItem>
            )}
          />
        )}
      </div>
    </div>
  )
}
