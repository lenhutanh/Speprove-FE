import { Link } from '@/i18n/navigation'
import type { ReactNode } from 'react'

const ROW_NAME =
  'text-primary text-left font-semibold break-words underline underline-offset-3'

interface RowLinkProps {
  href: string
  children: ReactNode
}

/** The name of a table row, which opens the page of that row. */
export function RowLink({ href, children }: RowLinkProps) {
  return (
    <Link href={href} className={ROW_NAME}>
      {children}
    </Link>
  )
}

interface RowButtonProps {
  onClick: () => void
  children: ReactNode
}

/** The name of a table row, which opens that row in a dialog. */
export function RowButton({ onClick, children }: RowButtonProps) {
  return (
    <button type='button' onClick={onClick} className={ROW_NAME}>
      {children}
    </button>
  )
}
