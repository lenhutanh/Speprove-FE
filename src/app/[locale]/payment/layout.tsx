import AppHeader from '@/app/[locale]/_components/app-header'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Nạp điểm',
  description: 'Chọn gói điểm và thanh toán nhanh qua VietQR trên Speprove.',
  robots: { index: false, follow: false },
}

export default function PaymentLayout({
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
