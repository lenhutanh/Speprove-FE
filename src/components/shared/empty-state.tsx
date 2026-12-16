'use client'

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { cn } from 'cn'
import type { ReactNode } from 'react'

export interface EmptyStateProps {
  icon?: ReactNode
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  size?: 'default' | 'sm'
  bordered?: boolean
  className?: string
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  size = 'default',
  bordered = size === 'default',
  className,
}: EmptyStateProps) {
  const isSmall = size === 'sm'

  return (
    <Empty
      className={cn(
        isSmall ? 'gap-3 py-8 md:p-6' : 'py-12',
        bordered && 'border-border bg-card rounded-xl border border-dashed',
        className,
      )}
    >
      <EmptyHeader>
        {icon && (
          <EmptyMedia
            variant='icon'
            className={cn(
              isSmall && 'mb-1 size-9 [&_svg:not([class*="size-"])]:size-4',
            )}
          >
            {icon}
          </EmptyMedia>
        )}
        <EmptyTitle
          className={cn(
            isSmall
              ? 'text-muted-foreground text-sm font-normal'
              : 'text-base font-medium',
          )}
        >
          {title}
        </EmptyTitle>
        {description && (
          <EmptyDescription className={cn(isSmall && 'text-xs')}>
            {description}
          </EmptyDescription>
        )}
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  )
}
