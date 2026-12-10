import AppHeader from '@/app/[locale]/_components/app-header'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Voice Rooms',
  description:
    'Phòng luyện nói tiếng Anh trực tiếp cùng cộng đồng, chia sẻ chủ đề và nâng cao phản xạ giao tiếp.',
}

export default function VoiceRoomLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <AppHeader />
      {children}
    </>
  )
}
