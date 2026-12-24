'use client'

import { Container } from '@/components/layout'
import { PageHeader } from '@/components/shared/page-header'
import { UserAvatar } from '@/components/shared/user-avatar'
import { accountPageSchema } from '@/features/account/account.schema'
import AccountContent from '@/features/account/components/account-content'
import { AccountSections } from '@/features/account/components/account-sections'
import { useAuth, useValidatedSearchParams } from '@/hooks'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { cn } from 'cn'
import { ChevronLeft } from 'lucide-react'

/** Phones show the list of sections or one section, wider screens both. */
export default function AccountPage() {
  const { user } = useAuth()
  const { tab } = useValidatedSearchParams(accountPageSchema).params
  const active = tab ?? 'profile'

  if (!user) return null

  return (
    <Container className='py-6'>
      <div className={cn('mb-6', tab && 'max-lg:hidden')}>
        <div className='max-lg:hidden'>
          <PageHeader title='Tài khoản' />
        </div>
        <div className='flex items-center gap-4 lg:hidden'>
          <UserAvatar
            name={user.fullName}
            src={user.avatarUrl}
            className='size-16 **:data-[slot=avatar-fallback]:text-xl'
          />
          <div className='min-w-0'>
            <h1 className='text-2xl font-bold wrap-anywhere'>
              {user.fullName}
            </h1>
            <p className='text-muted-foreground text-[15px] wrap-anywhere'>
              {user.email}
            </p>
          </div>
        </div>
      </div>
      <div className='grid items-start gap-6 lg:grid-cols-[15rem_minmax(0,50rem)]'>
        <div className={cn(tab && 'max-lg:hidden')}>
          <AccountSections active={active} />
        </div>
        <div
          className={cn(
            'bg-card rounded-xl border p-5 sm:px-6 sm:py-5.5',
            !tab && 'max-lg:hidden',
          )}
        >
          <Link
            href={route.account}
            className='text-primary mb-3 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold lg:hidden'
          >
            <ChevronLeft aria-hidden className='size-5' />
            Tài khoản
          </Link>
          <AccountContent key={active} tab={active} />
        </div>
      </div>
    </Container>
  )
}
