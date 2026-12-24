import CreateRoomView from '@/features/voice-room/components/create-room-view'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Mở phòng mới' }

export default function NewVoiceRoomPage() {
  return <CreateRoomView />
}
