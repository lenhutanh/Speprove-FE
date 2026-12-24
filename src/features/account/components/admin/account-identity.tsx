import type { AdminAccount } from '../../account.type'

interface AccountIdentityProps {
  account: Pick<AdminAccount, 'fullName' | 'email'>
}

export function AccountIdentity({ account }: AccountIdentityProps) {
  return (
    <div className='min-w-0'>
      <p className='wrap-anywhere'>{account.fullName}</p>
      <p className='text-muted-foreground text-sm font-normal wrap-anywhere'>
        {account.email}
      </p>
    </div>
  )
}
