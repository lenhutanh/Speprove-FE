import { Link } from '@/i18n/navigation'
import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  description?: ReactNode
  /** The list this page was opened from */
  back?: { href: string; label: string }
  actions?: ReactNode
}

export function PageHeader({
  title,
  description,
  back,
  actions,
}: PageHeaderProps) {
  return (
    <div className='flex flex-wrap items-center justify-between gap-x-5 gap-y-3'>
      <div className='min-w-0 flex-[1_1_16rem] space-y-1'>
        <h1 className='text-2xl leading-8 font-bold tracking-tight'>{title}</h1>
        {description && <p className='text-muted-foreground'>{description}</p>}
      </div>
      {(back || actions) && (
        <div className='flex flex-wrap items-center gap-2.5'>
          {back && (
            <Link
              href={back.href}
              className='text-primary flex min-h-11 items-center gap-1.5 px-2 text-[15px] font-semibold'
            >
              <ChevronLeft className='size-4.5' />
              {back.label}
            </Link>
          )}
          {actions}
        </div>
      )}
    </div>
  )
}
