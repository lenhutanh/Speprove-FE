'use client'

import AccountMenu from '@/components/layout/account-menu'
import { Credit } from '@/components/shared/credit'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks'
import { Link, usePathname } from '@/i18n/navigation'
import route from '@/routes'
import { UserRound } from 'lucide-react'
import type { ReactNode } from 'react'
import ThemeToggle from './theme-toggle'

export default function Actions({
  notifications,
}: {
  notifications?: ReactNode
}) {
  const { isAuthenticated, isLoading, user } = useAuth()
  const pathname = usePathname()
  const returnUrl = encodeURIComponent(pathname)

  if (isLoading) return <Skeleton className='h-11 w-32 rounded-xl' />

  if (!isAuthenticated) {
    return (
      <>
        <ThemeToggle />
        <Button asChild variant='ghost' size='touch' className='px-3'>
          <Link href={`${route.login}?returnUrl=${returnUrl}`}>Đăng nhập</Link>
        </Button>
        <Button asChild size='touch' className='hidden sm:inline-flex'>
          <Link href={route.register}>Tạo tài khoản</Link>
        </Button>
      </>
    )
  }

  return (
    <>
      <Link
        href={`${route.payment}?returnUrl=${returnUrl}`}
        className='bg-sun text-sun-foreground flex min-h-11 items-center rounded-full px-3.5 text-sm font-bold'
      >
        <Credit amount={user?.balance ?? 0} />
      </Link>
      {notifications}
      <AccountMenu align='end'>
        <Button variant='ghost' size='icon-touch' aria-label='Tài khoản'>
          <UserRound />
        </Button>
      </AccountMenu>
    </>
  )
}
