'use client'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks'
import { Link, usePathname } from '@/i18n/navigation'
import route from '@/routes'
import { useTranslations } from 'next-intl'
import AccountDropdown from './account-dropdown'

export default function Actions() {
  const common = useTranslations('common')
  const { isAuthenticated, isLoading } = useAuth()
  const pathname = usePathname()

  if (isLoading) {
    return <Skeleton className='h-9 w-24 rounded-md' />
  }

  return (
    <div className='flex gap-3'>
      {isAuthenticated ? (
        <AccountDropdown />
      ) : (
        <>
          <Button variant={'outline'} asChild>
            <Link
              href={`${route.login}?returnUrl=${encodeURIComponent(pathname)}`}
            >
              {common('login')}
            </Link>
          </Button>
          <Button asChild>
            <Link href={route.register}>{common('sign_up')}</Link>
          </Button>
        </>
      )}
    </div>
  )
}
