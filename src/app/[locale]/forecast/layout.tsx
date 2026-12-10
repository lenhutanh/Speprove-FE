import AppHeader from '@/app/[locale]/_components/app-header'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Forecast IELTS Speaking',
  description:
    'Bộ đề Forecast IELTS Speaking cập nhật mới nhất theo quý, luyện tập và nhận chấm điểm AI chi tiết.',
}

export default function ForecastLayout({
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
