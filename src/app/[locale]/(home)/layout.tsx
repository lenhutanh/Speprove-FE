import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className='flex min-h-screen flex-col'>
      <Header />
      <main className='flex flex-1 flex-col'>{children}</main>
      <Footer />
    </div>
  )
}
