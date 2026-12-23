'use client'

import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { STATS_DAYS } from '@/features/analytics/analytics.constants'
import { analyticsKeys } from '@/features/analytics/analytics.query'
import { useAnalyticsParams } from '@/features/analytics/hooks/use-analytics-params'
import { adminPaymentKeys } from '@/features/billing/payment.query'
import { forecastAdminKeys } from '@/features/forecast/forecast.queries'
import { formatDateTime } from '@/utils'
import { useQueryClient } from '@tanstack/react-query'
import { cn } from 'cn'
import { RefreshCw } from 'lucide-react'
import type { ReactNode } from 'react'

const REFRESH_KEYS = [
  analyticsKeys.all,
  adminPaymentKeys.all,
  forecastAdminKeys.lists(),
]

interface StatsToolbarProps {
  results: { dataUpdatedAt: number; isFetching: boolean }[]
  filter?: ReactNode
}

export function StatsToolbar({ results, filter }: StatsToolbarProps) {
  const queryClient = useQueryClient()
  const { days, setDays } = useAnalyticsParams()
  const isReading = results.some((result) => result.isFetching)
  const readTimes = results
    .map((result) => result.dataUpdatedAt)
    .filter((time) => time > 0)

  return (
    <>
      {readTimes.length > 0 && (
        <span className='text-muted-foreground text-xs'>
          Cập nhật {formatDateTime(new Date(Math.min(...readTimes)))}
        </span>
      )}
      {filter !== undefined ? (
        filter
      ) : (
        <ToggleGroup
          type='single'
          variant='outline'
          size='sm'
          aria-label='Khoảng thời gian'
          value={String(days)}
          onValueChange={(value) => {
            const next = STATS_DAYS.find((item) => String(item) === value)
            if (next) setDays(next)
          }}
        >
          {STATS_DAYS.map((item) => (
            <ToggleGroupItem key={item} value={String(item)}>
              {item} ngày
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}
      <Button
        variant='outline'
        size='sm'
        disabled={isReading}
        onClick={() => {
          for (const queryKey of REFRESH_KEYS) {
            void queryClient.invalidateQueries({ queryKey })
          }
        }}
      >
        <RefreshCw className={cn(isReading && 'animate-spin')} />
        Làm mới
      </Button>
    </>
  )
}
