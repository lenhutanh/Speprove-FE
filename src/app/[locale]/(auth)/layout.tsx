import { BrandLogo } from '@/components/shared/brand-logo'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { SignInScene } from './_components/sign-in-scene'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className='bg-card flex min-h-svh'>
      <main className='flex flex-1 flex-col gap-8 px-4 pt-7 pb-10 sm:px-16'>
        <Link
          href={route.home}
          className='flex min-h-11 items-center self-start'
        >
          <BrandLogo />
        </Link>
        <div className='m-auto flex w-full max-w-105 flex-col gap-5.5'>
          {children}
        </div>
      </main>
      <SignInScene className='flex-1 max-lg:hidden' />
    </div>
  )
}
