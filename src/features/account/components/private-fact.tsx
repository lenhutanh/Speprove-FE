import type { ReactNode } from 'react'

interface PrivateFactProps {
  name: string
  children: ReactNode
}

export function PrivateFact({ name, children }: PrivateFactProps) {
  return (
    <div>
      <dt className='text-muted-foreground text-[15px]'>{name}</dt>
      <dd className='mt-0.5 wrap-anywhere'>{children}</dd>
    </div>
  )
}
