import AppHeader from '@/app/[locale]/_components/app-header'
import { Footer } from '@/components/layout/footer'

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className='bg-card flex min-h-svh flex-col'>
      <AppHeader className='bg-mint border-transparent' />
      <main className='flex-1'>{children}</main>
      <Footer />
    </div>
  )
}
