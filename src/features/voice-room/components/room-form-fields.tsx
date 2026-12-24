import { FormInput, FormSelect, FormTextarea } from '@/components/form'
import { ChoiceRow } from '@/components/shared/choice-row'
import { FieldLegend, FieldSet } from '@/components/ui/field'
import { RadioGroup } from '@/components/ui/radio-group'
import type { ReactNode } from 'react'
import { Controller, type Control } from 'react-hook-form'
import {
  LEVEL_OPTIONS,
  TOPIC_OPTIONS,
  VOICE_ROOM_CONFIG,
} from '../voice-room.constants'
import type { RoomFormValues } from '../voice-room.schema'

const PUBLIC = 'public'
const PRIVATE = 'private'

export const ROOM_FIELD_CLASS = 'min-h-12 w-full rounded-xl text-base'

const { MIN_PEOPLE, MAX_PEOPLE } = VOICE_ROOM_CONFIG

interface RoomFormFieldsProps {
  control: Control<RoomFormValues>
  /** The room cannot get smaller than the people already in it */
  minPeople?: number
  /** Shown before the greeting */
  children?: ReactNode
}

export function RoomFormFields({
  control,
  minPeople = MIN_PEOPLE,
  children,
}: RoomFormFieldsProps) {
  return (
    <>
      <FormInput
        control={control}
        name='title'
        label='Tên phòng'
        placeholder='Luyện Part 2 tối thứ Năm'
        className='h-12 rounded-xl text-base'
      />
      <div className='grid gap-5 sm:grid-cols-2'>
        <FormSelect
          control={control}
          name='topicType'
          label='Chủ đề'
          options={TOPIC_OPTIONS}
          className={ROOM_FIELD_CLASS}
        />
        <FormSelect
          control={control}
          name='level'
          label='Trình độ'
          options={LEVEL_OPTIONS}
          className={ROOM_FIELD_CLASS}
        />
      </div>
      <FormSelect
        control={control}
        name='maxParticipants'
        label='Số người tối đa'
        valueAsNumber
        options={Array.from(
          { length: MAX_PEOPLE - MIN_PEOPLE + 1 },
          (_, index) => {
            const value = MIN_PEOPLE + index
            return {
              value,
              label: `${value} người`,
              disabled: value < minPeople,
            }
          },
        )}
        className={ROOM_FIELD_CLASS}
      />
      <Controller
        control={control}
        name='isPrivate'
        render={({ field }) => (
          <FieldSet className='gap-3'>
            <FieldLegend variant='label'>Ai vào được phòng</FieldLegend>
            <RadioGroup
              value={field.value ? PRIVATE : PUBLIC}
              onValueChange={(value) => field.onChange(value === PRIVATE)}
              className='gap-3'
            >
              <ChoiceRow
                value={PUBLIC}
                title='Công khai'
                description='Phòng hiện trong danh sách, ai cũng vào được'
              />
              <ChoiceRow
                value={PRIVATE}
                title='Riêng tư'
                description='Phòng ẩn khỏi danh sách, chỉ vào bằng link mời'
              />
            </RadioGroup>
          </FieldSet>
        )}
      />
      {children}
      <FormTextarea
        control={control}
        name='welcomeMessage'
        label='Lời chào khi có người vào, không bắt buộc'
        placeholder='Chào bạn, mình đang luyện chủ đề du lịch nhé'
        description='Viết [username] ở chỗ bạn muốn hiện tên người vào.'
        className='rounded-xl text-base md:text-base'
      />
    </>
  )
}
