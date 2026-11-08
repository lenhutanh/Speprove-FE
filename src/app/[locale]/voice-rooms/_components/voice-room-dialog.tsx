'use client'

import { Col, InputField, Row, SelectField } from '@/components/form'
import { BaseForm } from '@/components/form/base-form'
import PasswordField from '@/components/form/password-field'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { FormField } from '@/components/ui/form'
import { VOICE_ROOM_LEVEL_OPTIONS, VOICE_ROOM_TOPIC_OPTIONS } from '@/constants'
import {
  useCreateVoiceRoomMutation,
  useUpdateVoiceRoomMutation,
} from '@/queries/voice-room.query'
import { useAppLoadingStore } from '@/store'
import { VOICE_ROOM_LEVEL, VOICE_ROOM_TOPIC_TYPE, VoiceRoomItem } from '@/types'
import {
  createVoiceRoomFormSchema,
  CreateVoiceRoomFormValues,
} from '@/validations'
import React from 'react'
import { toast } from 'sonner'

export interface VoiceRoomDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  room?: VoiceRoomItem | null
  currentParticipantCount?: number
  onSuccess?: (roomId?: string) => void
}

export const VoiceRoomDialog: React.FC<VoiceRoomDialogProps> = ({
  open,
  onOpenChange,
  room,
  currentParticipantCount,
  onSuccess,
}) => {
  const isEdit = Boolean(room)
  const { withLoading } = useAppLoadingStore()
  const { mutateAsync: createRoom, isPending: isCreating } =
    useCreateVoiceRoomMutation()
  const { mutateAsync: updateRoom, isPending: isUpdating } =
    useUpdateVoiceRoomMutation()

  const isPending = isCreating || isUpdating

  const defaultValues: CreateVoiceRoomFormValues = {
    title: room?.title || '',
    topicType: room?.topicType || VOICE_ROOM_TOPIC_TYPE.FREE_TALK,
    level: room?.level || VOICE_ROOM_LEVEL.ALL,
    maxParticipants: room?.maxParticipants || 2,
    isPrivate: room?.isPrivate || false,
    pinCode: room?.pinCode || '',
    allowMemberPin: room?.allowMemberPin || false,
  }

  const participantOptions = React.useMemo(() => {
    return [2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
      const isDisabled = Boolean(
        isEdit && currentParticipantCount && num < currentParticipantCount,
      )
      return {
        label: isDisabled
          ? `${num} (Tối thiểu ${currentParticipantCount})`
          : `${num}`,
        value: num,
        disabled: isDisabled,
      }
    })
  }, [isEdit, currentParticipantCount])

  const handleSubmit = async (values: CreateVoiceRoomFormValues) => {
    if (isEdit && room) {
      if (
        currentParticipantCount &&
        values.maxParticipants < currentParticipantCount
      ) {
        toast.error(
          `Phòng đang có ${currentParticipantCount} người, không thể giảm số lượng tối đa xuống dưới ${currentParticipantCount}`,
        )
        return
      }

      try {
        await withLoading(
          updateRoom({
            id: room.id,
            payload: {
              title: values.title.trim(),
              topicType: values.topicType,
              level: values.level,
              maxParticipants: values.maxParticipants,
              isPrivate: values.isPrivate,
              pinCode: values.isPrivate ? values.pinCode?.trim() : null,
              allowMemberPin: values.allowMemberPin,
            },
          }),
        )

        toast.success('Cập nhật cài đặt phòng thành công!')
        onOpenChange(false)
        onSuccess?.(room.id)
      } catch (err: any) {
        toast.error(err?.message || 'Không thể cập nhật cài đặt lúc này')
      }
      return
    }

    try {
      const res = await withLoading(
        createRoom({
          title: values.title.trim(),
          topicType: values.topicType,
          level: values.level,
          maxParticipants: values.maxParticipants,
          isPrivate: values.isPrivate,
          pinCode: values.isPrivate ? values.pinCode?.trim() : null,
        }),
      )

      toast.success('Tạo phòng luyện nói thành công!')
      onOpenChange(false)

      const newRoomId = res.data?.room?.id
      if (newRoomId && onSuccess) {
        onSuccess(newRoomId)
      }
    } catch (err: any) {
      toast.error(err?.message || 'Không thể tạo phòng lúc này')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[480px]'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2 text-xl font-bold'>
            {isEdit ? 'Cài đặt phòng' : 'Tạo phòng luyện nói mới'}
          </DialogTitle>
        </DialogHeader>

        <BaseForm<CreateVoiceRoomFormValues>
          key={room ? `edit-${room.id}-${open}` : 'create'}
          schema={createVoiceRoomFormSchema}
          defaultValues={defaultValues}
          onSubmit={handleSubmit}
          className='space-y-4 bg-transparent pt-1'
        >
          {({ control, watch }) => {
            const isPrivate = watch('isPrivate')

            return (
              <>
                <InputField
                  control={control}
                  name='title'
                  label='Tiêu đề phòng'
                  placeholder='VD: Luyện phản xạ Part 2 - Chủ đề Du lịch...'
                  required
                />

                <SelectField
                  control={control}
                  name='topicType'
                  label='Chủ đề thảo luận'
                  options={VOICE_ROOM_TOPIC_OPTIONS}
                />

                <Row className='mb-4'>
                  <Col span={12}>
                    <SelectField
                      control={control}
                      name='level'
                      label='Trình độ yêu cầu'
                      options={VOICE_ROOM_LEVEL_OPTIONS}
                    />
                  </Col>

                  <Col span={12}>
                    <SelectField
                      control={control}
                      name='maxParticipants'
                      label='Số người tối đa'
                      options={participantOptions}
                    />
                  </Col>
                </Row>

                <div className='space-y-3 pt-1'>
                  <FormField
                    control={control}
                    name='isPrivate'
                    render={({ field }) => (
                      <div className='flex items-center space-x-2'>
                        <Checkbox
                          id='isPrivate'
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                        <label
                          htmlFor='isPrivate'
                          className='cursor-pointer text-sm leading-none font-medium'
                        >
                          Đặt phòng riêng tư (Yêu cầu mã PIN)
                        </label>
                      </div>
                    )}
                  />

                  {isPrivate && (
                    <PasswordField
                      control={control}
                      name='pinCode'
                      label='Mã PIN bảo mật'
                      placeholder='VD: 123456'
                      required
                    />
                  )}

                  {isEdit && (
                    <FormField
                      control={control}
                      name='allowMemberPin'
                      render={({ field }) => (
                        <div className='flex items-center space-x-2 pt-1'>
                          <Checkbox
                            id='allowMemberPin'
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                          <label
                            htmlFor='allowMemberPin'
                            className='cursor-pointer text-sm leading-none font-medium'
                          >
                            Cho phép thành viên tự do ghim câu hỏi
                          </label>
                        </div>
                      )}
                    />
                  )}
                </div>

                <div className='flex justify-end gap-2 pt-2'>
                  <Button
                    type='button'
                    variant='outline'
                    onClick={() => onOpenChange(false)}
                    disabled={isPending}
                  >
                    Hủy
                  </Button>
                  <Button type='submit' disabled={isPending}>
                    {isPending
                      ? isEdit
                        ? 'Đang lưu...'
                        : 'Đang tạo phòng...'
                      : isEdit
                        ? 'Lưu thay đổi'
                        : 'Tạo & Vào phòng ngay'}
                  </Button>
                </div>
              </>
            )
          }}
        </BaseForm>
      </DialogContent>
    </Dialog>
  )
}
