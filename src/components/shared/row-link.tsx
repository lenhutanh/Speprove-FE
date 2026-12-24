import { Link } from '@/i18n/navigation'
import type { ReactNode } from 'react'

interface RowLinkProps {
  href: string
  children: ReactNode
}

/** The name of a table row, which opens the page of that row. */
export function RowLink({ href, children }: RowLinkProps) {
  return (
    <Link
      href={href}
      className='text-primary font-semibold break-words underline underline-offset-3'
    >
      {children}
    </Link>
  )
}
