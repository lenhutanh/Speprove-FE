import { Form, FormSelect } from '@/components/form'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { zodResolver } from '@hookform/resolvers/zod'
import { useParticipants } from '@livekit/components-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { POLICY_OPTIONS } from '../../voice-room.constants'
import { useUpdateRoomMutation } from '../../voice-room.query'
import { roomFormSchema, type RoomFormValues } from '../../voice-room.schema'
import type { VoiceRoom } from '../../voice-room.type'
import { ROOM_FIELD_CLASS, RoomFormFields } from '../room-form-fields'

interface SettingsDialogProps {
  room: VoiceRoom
  onClose: () => void
}

export function SettingsDialog({ room, onClose }: SettingsDialogProps) {
  const peopleCount = useParticipants().length
  const { mutateAsync: updateRoom, isPending } = useUpdateRoomMutation(room.id)
  const form = useForm({
    resolver: zodResolver(roomFormSchema),
    defaultValues: { ...room, welcomeMessage: room.welcomeMessage ?? '' },
  })

  const save = async (values: RoomFormValues) => {
    await updateRoom(values)
    toast.success('Đã lưu cài đặt phòng')
    onClose()
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent
        aria-describedby={undefined}
        className='max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-xl'
      >
        <DialogHeader>
          <DialogTitle>Cài đặt phòng</DialogTitle>
        </DialogHeader>
        <Form form={form} onSubmit={save} className='space-y-5'>
          <RoomFormFields control={form.control} minPeople={peopleCount}>
            <div className='grid gap-5 sm:grid-cols-2'>
              <FormSelect
                control={form.control}
                name='speakingPolicy'
                label='Ai được nói'
                options={POLICY_OPTIONS}
                className={ROOM_FIELD_CLASS}
              />
              <FormSelect
                control={form.control}
                name='questionPinPolicy'
                label='Ai được ghim câu hỏi'
                options={POLICY_OPTIONS}
                className={ROOM_FIELD_CLASS}
              />
            </div>
          </RoomFormFields>
          <Button
            type='submit'
            size='xl'
            disabled={isPending}
            className='w-full'
          >
            {isPending && <Spinner />}
            Lưu thay đổi
          </Button>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
