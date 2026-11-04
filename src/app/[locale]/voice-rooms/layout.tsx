import { Header } from '@/components/app/header'

export default function VoiceRoomLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Header />
      {children}
    </>
  )
}
