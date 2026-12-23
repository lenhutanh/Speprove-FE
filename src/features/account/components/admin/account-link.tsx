'use client'

import { PERMISSION } from '@/constants/permission'
import { usePermission } from '@/hooks'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import type { AdminAccount } from '../../account.type'

type AccountLinkProps = Pick<AdminAccount, 'id' | 'fullName'>

export function AccountLink({ id, fullName }: AccountLinkProps) {
  const { can } = usePermission()

  if (!can(PERMISSION.ACCOUNT.VIEW)) return fullName

  return (
    <Link href={`${route.adminAccounts}/${id}`} className='hover:underline'>
      {fullName}
    </Link>
  )
}

export function AccountIdentity({
  account,
}: {
  account: Pick<AdminAccount, 'id' | 'fullName' | 'email'>
}) {
  return (
    <div className='min-w-0'>
      <p className='truncate font-medium'>
        <AccountLink id={account.id} fullName={account.fullName} />
      </p>
      <p className='text-muted-foreground truncate text-xs'>{account.email}</p>
    </div>
  )
}
