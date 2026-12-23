'use client'

import { Skeleton } from '@/components/ui/skeleton'
import type { ForecastType } from '@/types'
import { formatDateRange } from '@/utils'
import { CalendarDays, ImageIcon } from 'lucide-react'
import Image from 'next/image'
import type { ReactNode } from 'react'

interface ForecastHeaderProps {
  forecast: ForecastType
  badge?: ReactNode
}

export function ForecastHeader({ forecast, badge }: ForecastHeaderProps) {
  const validRange = formatDateRange(forecast.validFrom, forecast.validTo)

  return (
    <div className='flex flex-col items-center gap-4 py-2 text-center'>
      {forecast.thumbnail ? (
        <Image
          src={forecast.thumbnail}
          alt={forecast.name}
          width={400}
          height={240}
          className='h-52 w-auto max-w-full rounded-xl object-contain sm:h-60'
        />
      ) : (
        <div
          role='img'
          aria-label={forecast.name}
          className='bg-muted text-muted-foreground/40 flex h-52 w-full max-w-sm items-center justify-center rounded-xl sm:h-60'
        >
          <ImageIcon className='size-12' />
        </div>
      )}

      <div className='w-full max-w-2xl space-y-1.5'>
        <div className='flex flex-wrap items-center justify-center gap-2'>
          <h1 className='text-2xl font-semibold tracking-tight break-words'>
            {forecast.name}
          </h1>
          {badge}
        </div>

        <p className='text-muted-foreground text-sm font-medium'>
          Quý {forecast.quarter} / {forecast.year}
        </p>

        {validRange && (
          <p className='text-muted-foreground flex items-center justify-center gap-1.5 text-xs'>
            <CalendarDays className='size-3.5' />
            <span>{validRange}</span>
          </p>
        )}

        {forecast.description && (
          <p className='text-muted-foreground pt-1 text-sm break-words'>
            {forecast.description}
          </p>
        )}
      </div>
    </div>
  )
}

export function ForecastHeaderSkeleton() {
  return (
    <div className='flex flex-col items-center gap-4 py-2'>
      <Skeleton className='h-52 w-full max-w-sm rounded-xl sm:h-60' />
      <div className='flex w-full max-w-2xl flex-col items-center gap-2'>
        <Skeleton className='h-8 w-64' />
        <Skeleton className='h-4 w-44' />
      </div>
    </div>
  )
}
