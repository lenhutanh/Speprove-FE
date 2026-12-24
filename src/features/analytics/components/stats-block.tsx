import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { StatsResult } from '@/features/analytics/analytics.query'
import { cn } from 'cn'
import type { ReactNode } from 'react'

/** A table inside a block has no frame of its own. */
export const TABLE_IN_BLOCK = 'rounded-none border-0'

interface StatsBlockProps<T> {
  title: string
  description?: ReactNode
  action?: ReactNode
  /** The content is a table, which reaches the edges of the card */
  isTable?: boolean
  className?: string
  result: StatsResult<T>
  isEmpty: (data: T) => boolean
  emptyText: string
  children: (data: T) => ReactNode
}

/** One card of the numbers: a title, then its chart or table. */
export function StatsBlock<T>({
  title,
  description,
  action,
  isTable = false,
  className,
  result,
  isEmpty,
  emptyText,
  children,
}: StatsBlockProps<T>) {
  const data = result.data?.data
  const hasContent = data !== undefined && !result.isError && !isEmpty(data)

  const renderContent = () => {
    if (result.isError) {
      return (
        <EmptyState
          size='sm'
          title='Chưa tải được số liệu'
          action={
            <Button
              variant='outline'
              size='touch'
              onClick={() => result.refetch()}
            >
              Thử lại
            </Button>
          }
        />
      )
    }
    if (data === undefined) return <Skeleton className='h-52 w-full' />
    return isEmpty(data) ? (
      <EmptyState size='sm' title={emptyText} />
    ) : (
      children(data)
    )
  }

  return (
    <section
      aria-label={title}
      className={cn(
        'bg-card min-w-0 overflow-hidden rounded-xl border',
        className,
      )}
    >
      <div
        className={cn(
          'flex flex-wrap items-center justify-between gap-3 px-3.5 py-3.5',
          !isTable && 'sm:px-5',
        )}
      >
        <div className='min-w-0 flex-1 basis-56'>
          <h2 className='text-lg leading-7 font-bold'>{title}</h2>
          {description && (
            <p className='text-muted-foreground text-sm'>{description}</p>
          )}
        </div>
        {action}
      </div>
      <div
        className={cn(
          'transition-opacity',
          !(isTable && hasContent) && 'px-3.5 pb-4',
          !isTable && 'sm:px-5',
          result.isPlaceholderData && 'opacity-60',
        )}
      >
        {renderContent()}
      </div>
    </section>
  )
}
