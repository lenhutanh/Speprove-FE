'use client'

import { Skeleton } from '@/components/ui/skeleton'
import { Link } from '@/i18n/navigation'
import type { ForecastType } from '@/types'
import { formatDateRange } from '@/utils'
import { cn } from 'cn'
import { CalendarDays, ImageIcon } from 'lucide-react'
import Image from 'next/image'
import type { ReactNode } from 'react'

interface ForecastCardProps {
  forecast: ForecastType
  href: string
  badge?: ReactNode
  className?: string
}

export function ForecastCard({
  forecast,
  href,
  badge,
  className,
}: ForecastCardProps) {
  const validRange = formatDateRange(forecast.validFrom, forecast.validTo)
  const periodLabel = validRange ?? `Quý ${forecast.quarter} / ${forecast.year}`

  return (
    <Link
      href={href}
      className={cn(
        'group bg-card flex h-full flex-col overflow-hidden rounded-xl border',
        'hover:border-primary/50 hover:bg-accent/50 transition-all duration-200 hover:shadow-sm',
        className,
      )}
    >
      <div className='bg-muted/40 relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden'>
        {badge && (
          <div className='absolute top-2.5 right-2.5 z-10'>{badge}</div>
        )}

        {forecast.thumbnail ? (
          <Image
            src={forecast.thumbnail}
            alt={forecast.name}
            width={400}
            height={300}
            className='h-full w-auto max-w-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.02]'
          />
        ) : (
          <div
            role='img'
            aria-label={forecast.name}
            className='bg-muted text-muted-foreground/40 flex h-full w-full items-center justify-center'
          >
            <ImageIcon className='size-10' />
          </div>
        )}
      </div>

      <div className='flex min-w-0 flex-1 flex-col gap-3 p-4'>
        <div className='text-foreground line-clamp-2 text-sm leading-snug font-semibold break-words'>
          {forecast.name}
        </div>
        <div className='text-muted-foreground mt-auto inline-flex items-center gap-1.5 text-xs'>
          <CalendarDays className='size-3.5 shrink-0' />
          <span>{periodLabel}</span>
        </div>
      </div>
    </Link>
  )
}

export function ForecastCardSkeleton() {
  return (
    <div className='bg-card flex h-full flex-col overflow-hidden rounded-xl border'>
      <Skeleton className='aspect-[4/3] w-full rounded-none' />
      <div className='flex flex-1 flex-col gap-3 p-4'>
        <Skeleton className='h-4 w-3/4' />
        <Skeleton className='mt-auto h-3.5 w-1/2' />
      </div>
    </div>
  )
}
