import { Header } from '@/components/layout/header'

export default function PaymentLayout({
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
