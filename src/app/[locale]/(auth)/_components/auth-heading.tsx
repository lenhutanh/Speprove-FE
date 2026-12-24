import type { ReactNode } from 'react'

interface AuthHeadingProps {
  title: string
  children: ReactNode
}

export function AuthHeading({ title, children }: AuthHeadingProps) {
  return (
    <div className='flex flex-col gap-2'>
      <h1 className='text-3xl font-bold tracking-tight'>{title}</h1>
      <p className='text-muted-foreground wrap-anywhere'>{children}</p>
    </div>
  )
}
