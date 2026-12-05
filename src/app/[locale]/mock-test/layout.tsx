import { Header } from '@/components/layout/header'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Mock Test IELTS Speaking',
  description:
    'Thi thử IELTS Speaking 3 phần như phòng thi thật với giám khảo AI và chấm điểm theo 4 tiêu chí.',
}

export default function MockTestLayout({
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
