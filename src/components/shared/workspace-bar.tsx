import { Button } from '@/components/ui/button'
import { Link } from '@/i18n/navigation'
import { ChevronLeft } from 'lucide-react'
import type { MouseEventHandler, ReactNode } from 'react'

interface WorkspaceBarProps {
  backHref: string
  backLabel: string
  /** Stops the way back to ask first, with `preventDefault` */
  onBack?: MouseEventHandler
  /** Where the learner is, in the middle */
  children?: ReactNode
  action?: ReactNode
}

/** The only bar of a full-screen page, in place of the sidebar and the header. */
export function WorkspaceBar({
  backHref,
  backLabel,
  onBack,
  children,
  action,
}: WorkspaceBarProps) {
  return (
    <header className='bg-card sticky top-0 z-30 grid min-h-16 shrink-0 grid-cols-[minmax(auto,1fr)_minmax(0,auto)_minmax(auto,1fr)] items-center gap-2 border-b px-2 py-2 sm:px-6'>
      <Button
        asChild
        variant='ghost'
        size='touch'
        className='justify-self-start px-2.5 text-sm'
      >
        <Link href={backHref} onClick={onBack}>
          <ChevronLeft />
          <span className='max-sm:sr-only'>{backLabel}</span>
        </Link>
      </Button>
      <div className='flex min-w-0 items-center justify-center'>{children}</div>
      <div className='flex justify-self-end pr-2 text-sm font-semibold sm:pr-0'>
        {action}
      </div>
    </header>
  )
}
