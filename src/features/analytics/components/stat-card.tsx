'use client'

import { ErrorState } from '@/components/shared/error-state'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import type { StatsDays } from '@/features/analytics/analytics.constants'
import type { StatsResult } from '@/features/analytics/analytics.query'
import type { Change } from '@/features/analytics/analytics.util'
import { cn } from 'cn'
import { Minus, TrendingDown, TrendingUp } from 'lucide-react'

const TREND = {
  up: { icon: TrendingUp, color: 'text-emerald-600 dark:text-emerald-400' },
  down: { icon: TrendingDown, color: 'text-destructive' },
  same: { icon: Minus, color: 'text-muted-foreground' },
} as const

const trendOf = (value: number) => {
  if (value === 0) return TREND.same
  return value > 0 ? TREND.up : TREND.down
}

function ChangeBadge({ change, days }: { change: Change; days: StatsDays }) {
  const { icon: Icon, color } = trendOf(change.value)

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge asChild variant='outline' className={color}>
          <button type='button'>
            <Icon />
            {change.text}
          </button>
        </Badge>
      </TooltipTrigger>
      <TooltipContent className='max-w-60'>
        So với {days} ngày trước đó. Hôm nay chưa hết ngày nhưng vẫn được tính.
      </TooltipContent>
    </Tooltip>
  )
}

interface StatCardProps<T> {
  label: string
  days: StatsDays
  result: StatsResult<T>
  read: (data: T) => { value: string; change: Change | null }
}

export function StatCard<T>({ label, days, result, read }: StatCardProps<T>) {
  if (result.isError) {
    return (
      <ErrorState
        title={`Không tải được ${label}`}
        onRetry={() => result.refetch()}
      />
    )
  }

  const stat = result.data && read(result.data.data)

  return (
    <Card>
      <CardHeader
        className={cn(
          'transition-opacity',
          result.isPlaceholderData && 'opacity-60',
        )}
      >
        <CardDescription>{label}</CardDescription>
        <CardTitle className='text-2xl'>
          {stat ? stat.value : <Skeleton className='h-6 w-24' />}
        </CardTitle>
        {stat?.change && (
          <CardAction>
            <ChangeBadge change={stat.change} days={days} />
          </CardAction>
        )}
      </CardHeader>
    </Card>
  )
}
