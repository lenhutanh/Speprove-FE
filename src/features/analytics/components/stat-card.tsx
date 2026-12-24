import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { StatsResult } from '@/features/analytics/analytics.query'
import type { Change } from '@/features/analytics/analytics.util'
import { cn } from 'cn'
import { ChangeText } from './change-text'

interface StatCardProps<T> {
  label: string
  result: StatsResult<T>
  read: (data: T) => { value: string; change: Change | null }
}

/** The width of a bold digit, in parts of the font size. */
const DIGIT_WIDTH = 0.6

/** A long number gets smaller instead of breaking into two lines. */
const fitOneLine = (text: string) =>
  `min(1.5rem, calc(100cqi / ${text.length * DIGIT_WIDTH}))`

export function StatCard<T>({ label, result, read }: StatCardProps<T>) {
  const stat = result.data && read(result.data.data)

  return (
    <section
      aria-label={label}
      className={cn(
        'bg-card @container min-w-0 rounded-xl border px-4 py-3.5 transition-opacity',
        result.isPlaceholderData && 'opacity-60',
      )}
    >
      <h2 className='text-muted-foreground text-[15px]'>{label}</h2>
      {result.isError ? (
        <Button
          variant='outline'
          size='sm'
          className='mt-2'
          onClick={() => result.refetch()}
        >
          Chưa tải được, thử lại
        </Button>
      ) : stat ? (
        <>
          <p
            className='leading-8 font-bold whitespace-nowrap tabular-nums'
            style={{ fontSize: fitOneLine(stat.value) }}
          >
            {stat.value}
          </p>
          <ChangeText change={stat.change} />
        </>
      ) : (
        <Skeleton className='mt-1.5 h-10 w-28' />
      )}
    </section>
  )
}
