'use client'

import { BaseForm } from '@/components/form/base-form'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { VOICE_ROOM_PARTICIPANT_OPTIONS } from '@/constants'
import { useUpdateVoiceRoomMutation } from '@/queries/voice-room.query'
import { useAppLoadingStore } from '@/store'
import { VoiceRoomItem } from '@/types'
import { roomSettingsFormSchema, RoomSettingsFormValues } from '@/validations'
import React, { useMemo } from 'react'
import { toast } from 'sonner'
import { AdvancedSettingsTab } from './room-settings/advanced-settings-tab'
import { GeneralSettingsTab } from './room-settings/general-settings-tab'

export interface RoomSettingsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  room: VoiceRoomItem
  currentParticipantCount: number
}

export const RoomSettingsDialog: React.FC<RoomSettingsDialogProps> = ({
  open,
  onOpenChange,
  room,
  currentParticipantCount,
}) => {
  const { withLoading } = useAppLoadingStore()
  const { mutateAsync: updateRoom, isPending } = useUpdateVoiceRoomMutation()

  const defaultValues: RoomSettingsFormValues = useMemo(() => {
    return {
      title: room.title,
      topicType: room.topicType,
      level: room.level,
      maxParticipants: room.maxParticipants,
      isPrivate: room.isPrivate,
      pinCode: room.pinCode || '',
      isWelcomeEnabled: Boolean(room.welcomeMessage),
      welcomeMessage: room.welcomeMessage || '',
      questionPinPolicy: room.questionPinPolicy,
      speakingPolicy: room.speakingPolicy,
    }
  }, [room])

  const participantOptions = useMemo(() => {
    return VOICE_ROOM_PARTICIPANT_OPTIONS.map((opt) => {
      const isDisabled = opt.value < currentParticipantCount
      return {
        label: isDisabled
          ? `${opt.value} (Tối thiểu ${currentParticipantCount})`
          : opt.label,
        value: opt.value,
        disabled: isDisabled,
      }
    })
  }, [currentParticipantCount])

  const handleSubmit = async (values: RoomSettingsFormValues) => {
    if (values.maxParticipants < currentParticipantCount) {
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
            speakingPolicy: values.speakingPolicy,
            questionPinPolicy: values.questionPinPolicy,
            welcomeMessage:
              values.isWelcomeEnabled && values.welcomeMessage?.trim()
                ? values.welcomeMessage.trim()
                : null,
          },
        }),
      )

      toast.success('Cập nhật cài đặt phòng thành công!')
      onOpenChange(false)
    } catch (err: any) {
      toast.error(err?.message || 'Không thể cập nhật cài đặt lúc này')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[90vh] overflow-hidden p-0 sm:max-w-lg'>
        <DialogHeader className='border-b px-6 pt-5 pb-4'>
          <DialogTitle className='text-base font-semibold'>
            Cài đặt phòng luyện nói
          </DialogTitle>
        </DialogHeader>

        <BaseForm<RoomSettingsFormValues>
          schema={roomSettingsFormSchema}
          defaultValues={defaultValues}
          onSubmit={handleSubmit}
        >
          {({ control, watch, setValue }) => {
            const isPrivate = watch('isPrivate')
            const isWelcomeEnabled = watch('isWelcomeEnabled')

            return (
              <div className='flex flex-col overflow-hidden'>
                <Tabs defaultValue='general' className='flex flex-col'>
                  <div className='px-6 pt-3'>
                    <TabsList className='grid w-full grid-cols-2'>
                      <TabsTrigger value='general'>Cài đặt chung</TabsTrigger>
                      <TabsTrigger value='advanced'>Nâng cao</TabsTrigger>
                    </TabsList>
                  </div>

                  <div className='max-h-[calc(90vh-170px)] overflow-y-auto px-6 py-4'>
                    <TabsContent value='general' className='mt-0'>
                      <GeneralSettingsTab
                        control={control}
                        isPrivate={isPrivate}
                        setValue={setValue}
                        participantOptions={participantOptions}
                      />
                    </TabsContent>

                    <TabsContent value='advanced' className='mt-0'>
                      <AdvancedSettingsTab
                        control={control}
                        isWelcomeEnabled={isWelcomeEnabled}
                        setValue={setValue}
                      />
                    </TabsContent>
                  </div>
                </Tabs>

                <div className='bg-muted/20 flex justify-end gap-2.5 border-t px-6 py-3.5'>
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    onClick={() => onOpenChange(false)}
                    disabled={isPending}
                  >
                    Hủy
                  </Button>
                  <Button type='submit' size='sm' disabled={isPending}>
                    Lưu thay đổi
                  </Button>
                </div>
              </div>
            )
          }}
        </BaseForm>
      </DialogContent>
    </Dialog>
  )
}
