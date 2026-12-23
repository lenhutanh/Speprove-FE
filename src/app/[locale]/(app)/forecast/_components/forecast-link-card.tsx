import { Card } from '@/components/ui/card'
import { Link } from '@/i18n/navigation'
import { cn } from 'cn'
import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'

interface ForecastLinkCardProps {
  href: string
  title: string
  index?: number
  badges?: ReactNode
  meta?: ReactNode
  children?: ReactNode
}

export default function ForecastLinkCard({
  href,
  title,
  index,
  badges,
  meta,
  children,
}: ForecastLinkCardProps) {
  return (
    <Link
      href={href}
      className='group focus-visible:ring-ring/50 block rounded-xl outline-none focus-visible:ring-[3px]'
    >
      <Card className='group-hover:border-primary/40 group-hover:bg-accent/50 h-full flex-row items-center gap-4 p-4 shadow-none transition-colors'>
        <div className='min-w-0 flex-1 space-y-2'>
          {badges && <div className='flex flex-wrap gap-2'>{badges}</div>}
          <p
            className={cn(
              'text-foreground group-hover:text-primary text-sm leading-snug transition-colors',
              index === undefined ? 'font-semibold' : 'font-medium',
            )}
          >
            {index !== undefined && `${index}. `}
            {title}
          </p>
          {children}
          {meta && (
            <div className='text-muted-foreground flex flex-wrap items-center gap-2 text-xs'>
              {meta}
            </div>
          )}
        </div>
        <ChevronRight className='text-muted-foreground group-hover:text-primary size-4 shrink-0 transition-transform group-hover:translate-x-0.5' />
      </Card>
    </Link>
  )
}
