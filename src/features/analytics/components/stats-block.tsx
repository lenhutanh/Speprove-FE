'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { StatsResult } from '@/features/analytics/analytics.query'
import { cn } from 'cn'
import type { ReactNode } from 'react'

interface StatsBlockProps<T> {
  title: string
  description?: string
  action?: ReactNode
  className?: string
  result: StatsResult<T>
  isEmpty: (data: T) => boolean
  emptyText: string
  children: (data: T) => ReactNode
}

export function StatsBlock<T>({
  title,
  description,
  action,
  className,
  result,
  isEmpty,
  emptyText,
  children,
}: StatsBlockProps<T>) {
  const data = result.data?.data

  const renderContent = () => {
    if (result.isError) {
      return (
        <ErrorState
          title='Không tải được số liệu'
          onRetry={() => result.refetch()}
        />
      )
    }
    if (data === undefined) return <Skeleton className='h-62.5 w-full' />
    if (isEmpty(data)) return <EmptyState size='sm' title={emptyText} />
    return children(data)
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent
        className={cn(
          'transition-opacity',
          result.isPlaceholderData && 'opacity-60',
        )}
      >
        {renderContent()}
      </CardContent>
    </Card>
  )
}
