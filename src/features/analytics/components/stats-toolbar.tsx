'use client'

import { Button } from '@/components/ui/button'
import { analyticsKeys } from '@/features/analytics/analytics.query'
import { adminPaymentKeys } from '@/features/billing/payment.query'
import { forecastAdminKeys } from '@/features/forecast/forecast.queries'
import { useQueryClient } from '@tanstack/react-query'
import { cn } from 'cn'
import { format } from 'date-fns'
import { RefreshCw } from 'lucide-react'
import type { ReactNode } from 'react'

const REFRESH_KEYS = [
  analyticsKeys.all,
  adminPaymentKeys.all,
  forecastAdminKeys.lists(),
]

interface StatsToolbarProps {
  results: { dataUpdatedAt: number; isFetching: boolean }[]
  /** The select that says which numbers are shown */
  children: ReactNode
}

export function StatsToolbar({ results, children }: StatsToolbarProps) {
  const queryClient = useQueryClient()
  const isReading = results.some((result) => result.isFetching)
  const readTimes = results
    .map((result) => result.dataUpdatedAt)
    .filter((time) => time > 0)

  const refresh = () => {
    for (const queryKey of REFRESH_KEYS) {
      void queryClient.invalidateQueries({ queryKey })
    }
  }

  return (
    <>
      <div className='flex items-center'>
        {readTimes.length > 0 && (
          <span className='text-muted-foreground text-sm'>
            Cập nhật lúc {format(Math.min(...readTimes), 'HH:mm')}
          </span>
        )}
        <Button
          variant='ghost'
          size='icon-touch'
          aria-label='Làm mới số liệu'
          disabled={isReading}
          onClick={refresh}
        >
          <RefreshCw className={cn(isReading && 'animate-spin')} />
        </Button>
      </div>
      {children}
    </>
  )
}
