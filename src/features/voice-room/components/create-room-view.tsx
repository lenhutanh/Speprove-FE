'use client'

import { Form } from '@/components/form'
import { Container } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { useNavigate, useRequiredUser } from '@/hooks'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import {
  VOICE_ROOM_CONFIG,
  VOICE_ROOM_LEVEL,
  VOICE_ROOM_POLICY,
  VOICE_ROOM_TOPIC_TYPE,
} from '../voice-room.constants'
import { useCreateRoomMutation } from '../voice-room.query'
import { roomFormSchema, type RoomFormValues } from '../voice-room.schema'
import { roomHref } from '../voice-room.util'
import { RoomFormFields } from './room-form-fields'

const NEW_ROOM: RoomFormValues = {
  title: '',
  topicType: VOICE_ROOM_TOPIC_TYPE.FREE_TALK,
  level: VOICE_ROOM_LEVEL.ALL,
  maxParticipants: VOICE_ROOM_CONFIG.DEFAULT_PEOPLE,
  isPrivate: false,
  welcomeMessage: '',
  speakingPolicy: VOICE_ROOM_POLICY.ALL,
  questionPinPolicy: VOICE_ROOM_POLICY.HOST_ONLY,
}

export default function CreateRoomView() {
  useRequiredUser()
  const navigate = useNavigate()
  const { mutateAsync: createRoom, isPending } = useCreateRoomMutation()
  const form = useForm({
    resolver: zodResolver(roomFormSchema),
    defaultValues: NEW_ROOM,
  })

  const create = async (values: RoomFormValues) => {
    const { data } = await createRoom(values)
    navigate(roomHref(data.room.id), { replace: true })
  }

  return (
    <Container className='py-5 lg:py-7' contentClassName='max-w-2xl'>
      <Form
        form={form}
        onSubmit={create}
        className='bg-card space-y-5 rounded-2xl border p-5 sm:p-7'
      >
        <h1 className='text-2xl font-bold tracking-tight'>Mở phòng mới</h1>
        <RoomFormFields control={form.control} />
        <div className='flex flex-wrap gap-3 pt-1'>
          <Button type='submit' size='xl' disabled={isPending}>
            {isPending && <Spinner />}
            Mở phòng
          </Button>
          <Button asChild size='xl' variant='outline'>
            <Link href={route.voiceRooms}>Hủy</Link>
          </Button>
        </div>
      </Form>
    </Container>
  )
}
