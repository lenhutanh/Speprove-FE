import type { AdminAccount } from '../../account.type'

interface AccountIdentityProps {
  account: Pick<AdminAccount, 'fullName' | 'email'>
}

export function AccountIdentity({ account }: AccountIdentityProps) {
  return (
    <div className='min-w-0'>
      <p className='truncate font-medium'>{account.fullName}</p>
      <p className='text-muted-foreground truncate text-xs'>{account.email}</p>
    </div>
  )
}
