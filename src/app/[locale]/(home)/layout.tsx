import AppHeader from '@/app/[locale]/_components/app-header'
import { Footer } from '@/components/layout/footer'

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className='flex min-h-screen flex-col'>
      <AppHeader />
      <main className='flex flex-1 flex-col'>{children}</main>
      <Footer />
    </div>
  )
}
