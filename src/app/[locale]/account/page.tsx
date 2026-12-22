'use client'

import { Container } from '@/components/layout'
import { HEADER_HEIGHT } from '@/constants'
import type { AccountTabKey } from '@/features/account/account.constants'
import {
  accountPageSchema,
  creditLogPageSchema,
} from '@/features/account/account.schema'
import AccountContent from '@/features/account/components/account-content'
import AccountSidebar from '@/features/account/components/account-sidebar'
import { useAuth, useQueryParams, useValidatedSearchParams } from '@/hooks'
import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'

export default function AccountPage() {
  const searchParams = useSearchParams()
  const currentTab = searchParams.get('tab') || 'profile'
  const schema =
    currentTab === 'credit-log' ? creditLogPageSchema : accountPageSchema

  const {
    params: { tab },
  } = useValidatedSearchParams(schema) as { params: { tab: AccountTabKey } }
  const { user } = useAuth()
  const { setQueryParams } = useQueryParams<{
    tab: AccountTabKey
    search?: string
    refType?: string
    page?: number | string
  }>()

  const hasPassword = user?.hasPassword ?? false

  const activeTab =
    tab === 'change-password' && !hasPassword
      ? 'set-password'
      : tab === 'set-password' && hasPassword
        ? 'change-password'
        : tab

  useEffect(() => {
    if (!user) return
    if (activeTab === tab) return

    setQueryParams(
      {
        tab: activeTab === 'profile' ? undefined : activeTab,
      },
      { replace: true },
    )
  }, [activeTab, tab, setQueryParams, user])

  const handleChangeTab = (nextTab: AccountTabKey) => {
    setQueryParams(
      { tab: nextTab === 'profile' ? undefined : nextTab },
      { replace: true },
    )
  }

  if (!user) return null

  return (
    <Container
      style={{ minHeight: `calc(100vh - ${HEADER_HEIGHT}px)` }}
      className='bg-muted/40 py-4 sm:py-6'
    >
      <div className='flex flex-col gap-4 lg:flex-row lg:gap-8'>
        <AccountSidebar
          activeTab={activeTab}
          hasPassword={hasPassword}
          onChangeTab={handleChangeTab}
        />
        <AccountContent activeTab={activeTab} hasPassword={hasPassword} />
      </div>
    </Container>
  )
}
