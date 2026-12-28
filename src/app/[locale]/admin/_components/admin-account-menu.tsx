import AccountMenu from '@/components/layout/account-menu'
import route from '@/routes'
import type { ComponentProps } from 'react'

const ACCOUNT_LINK = { href: route.adminAccount, label: 'Hồ sơ' }

export function AdminAccountMenu(props: ComponentProps<typeof AccountMenu>) {
  return (
    <AccountMenu accountLink={ACCOUNT_LINK} showAndroidApp={false} {...props} />
  )
}
