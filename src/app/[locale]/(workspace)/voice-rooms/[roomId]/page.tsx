import VoiceRoomView from '@/features/voice-room/components/room/voice-room-view'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Phòng luyện nói',
  robots: { index: false },
}

export default function VoiceRoomPage() {
  return <VoiceRoomView />
}
